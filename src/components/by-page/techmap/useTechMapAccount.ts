import { useCallback, useEffect, useState } from 'react';
import { FirebaseError } from 'firebase/app';
import { GoogleAuthProvider, linkWithPopup, onIdTokenChanged, signInAnonymously, signInWithCredential, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { getFirebase } from './firebase';

export type Check={ docId: string; companyId: string; createdAt: Date };
type User={ uid: string; isAnonymous: boolean; email: string | null };

function checksOf(userId: string) {
    return query(collection(getFirebase().db, 'checkmarks'), where('userId', '==', userId));
}

function saveCheck(userId: string, companyId: string, createdAt: Date) {
    // The id is made from the user and company so that clicking twice doesn't add two checks
    return setDoc(doc(getFirebase().db, 'checkmarks', `${userId}_${companyId}`), { companyId, userId, createdAt, device: 'web' });
}

/** The user and the companies they have visited, which are shared with the iOS app when they sign into the same account */
export default function useTechMapAccount() {
    const [user, setUser]=useState<User | null>(null);
    const [isLoading, setIsLoading]=useState(true);
    const [checks, setChecks]=useState<Check[]>([]);
    const [error, setError]=useState<string | null>(null);

    // onIdTokenChanged instead of onAuthStateChanged since that one doesn't notice when a guest becomes a Google user
    useEffect(()=>onIdTokenChanged(getFirebase().auth, user=>{
        setUser(user && { uid: user.uid, isAnonymous: user.isAnonymous, email: user.email });
        setIsLoading(false);
    }), []);

    const uid=user?.uid;
    useEffect(()=>{
        setChecks([]);
        if (!uid) return;
        return onSnapshot(checksOf(uid), snapshot=>{
            setChecks(snapshot.docs.map(doc=>({
                docId: doc.id,
                companyId: doc.get('companyId'),
                createdAt: doc.get('createdAt').toDate()
            })));
        }, ()=>setError('Could not load the companies you have visited.'));
    }, [uid]);

    const addCheck=useCallback(async (companyId: string)=>{
        setError(null);
        try {
            // Guests only get an account once they have something to save
            const { auth }=getFirebase();
            const currentUser=auth.currentUser ?? (await signInAnonymously(auth)).user;
            await saveCheck(currentUser.uid, companyId, new Date());
        } catch {
            setError('Could not mark the company as visited. Please try again.');
        }
    }, []);

    const removeCheck=useCallback(async (companyId: string)=>{
        setError(null);
        try {
            await Promise.all(checks
                .filter(check=>check.companyId===companyId)
                .map(check=>deleteDoc(doc(getFirebase().db, 'checkmarks', check.docId)))
            );
        } catch {
            setError('Could not uncheck the company. Please try again.');
        }
    }, [checks]);

    const signIn=useCallback(async ()=>{
        setError(null);
        const { auth }=getFirebase();
        const provider=new GoogleAuthProvider();
        try {
            if (!auth.currentUser?.isAnonymous) {
                await signInWithPopup(auth, provider);
                return;
            }

            try {
                await linkWithPopup(auth.currentUser, provider); //keeps the guest's uid and therefore their checks
            } catch (error) {
                const credential=error instanceof FirebaseError && error.code==='auth/credential-already-in-use'
                    && GoogleAuthProvider.credentialFromError(error);
                if (!credential) throw error;

                // This Google account already has a TechMap account, so sign into it and bring the guest's checks over.
                // They have to be read first because users can only read their own checks.
                const guestChecks=(await getDocs(checksOf(auth.currentUser.uid))).docs;
                const { user }=await signInWithCredential(auth, credential);
                const alreadyChecked=new Set((await getDocs(checksOf(user.uid))).docs.map(doc=>doc.get('companyId')));
                await Promise.all(guestChecks
                    .filter(check=>!alreadyChecked.has(check.get('companyId')))
                    .map(check=>saveCheck(user.uid, check.get('companyId'), check.get('createdAt').toDate()))
                );
            }
        } catch (error) {
            const code=error instanceof FirebaseError ? error.code : '';
            if (code==='auth/popup-closed-by-user' || code==='auth/cancelled-popup-request') return;
            setError(code==='auth/popup-blocked'
                ? 'Your browser blocked the sign in popup. Allow popups for this site and try again.'
                : 'Could not sign in. Please try again.'
            );
        }
    }, []);

    const signOut=useCallback(()=>firebaseSignOut(getFirebase().auth), []);

    return { user, isLoading, checks, error, addCheck, removeCheck, signIn, signOut };
}
