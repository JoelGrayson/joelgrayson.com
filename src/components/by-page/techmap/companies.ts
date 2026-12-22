export type Company={
    id: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    imageName: string;
    description: string;
    /** empty when there is no Wikipedia article */
    wikipediaSlug: string;
    region: string;
    isHeadquarters: boolean;
};

export const REGIONS=[
    { code: 'bay-area', name: 'Bay Area' },
    { code: 'nyc', name: 'NYC' },
    { code: 'seattle', name: 'Seattle' },
    { code: 'all', name: 'All' }
] as const;

export type RegionCode=typeof REGIONS[number]['code'];

export function logoURL(company: Company) {
    return `/image/techmap/logos/${company.imageName}`;
}

type FirestoreValue={ stringValue?: string; doubleValue?: number; integerValue?: string; booleanValue?: boolean };
type FirestorePage={ documents?: { name: string; fields: Record<string, FirestoreValue> }[]; nextPageToken?: string };

/** Gets the same companies as the iOS app. Uses the REST API because they are public and this runs on the server. */
export async function fetchCompanies(): Promise<Company[]> {
    const url=new URL(`https://firestore.googleapis.com/v1/projects/${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}/databases/(default)/documents/companies`);
    url.searchParams.set('pageSize', '300');

    const companies: Company[]=[];
    let pageToken: string | undefined;
    do {
        if (pageToken) url.searchParams.set('pageToken', pageToken);
        const res=await fetch(url);
        if (!res.ok) throw new Error(`Could not fetch the TechMap companies: ${res.status}`);
        const page: FirestorePage=await res.json();

        for (const { name, fields } of page.documents ?? []) {
            companies.push({
                id: name.split('/').pop()!,
                name: fields.name?.stringValue ?? '',
                address: fields.address?.stringValue ?? '',
                lat: toNumber(fields.lat),
                lng: toNumber(fields.lng),
                imageName: fields.imageName?.stringValue ?? '',
                description: fields.description?.stringValue ?? '',
                wikipediaSlug: fields.wikipediaSlug?.stringValue ?? '',
                region: fields.region?.stringValue ?? '',
                isHeadquarters: fields.isHeadquarters?.booleanValue ?? false
            });
        }
        pageToken=page.nextPageToken;
    } while (pageToken);

    return companies.sort((a, b)=>a.name.localeCompare(b.name));
}

function toNumber(value?: FirestoreValue) {
    return Number(value?.doubleValue ?? value?.integerValue ?? 0);
}
