#!/bin/bash

J_PATH="/Users/joelgrayson/Desktop/Software/joelgrayson.com/joelgrayson.com/joelgrayson.com"

# Optional, for fixing history by hand. Day to day nothing here needs running:
#   - Edit Time downloads are fetched from Apple by the site (src/data/stats/editTime.ts)
#   - Focus and Homework Checker users are pushed daily by the laptop scraper (../../joelgraysonvm)
# This script backfills exact Focus and Homework Checker history into the Stats table from
# the CSV exports of the Chrome Web Store developer dashboard.


# Clear the way for Focus and Homework Checker stats
echo Run \`prisma studio\` in the background to find the correct date
$J_PATH/subroutines/parts/remove-chrome-extension-stats-after-certain-date.js


# Focus for Google Docs
# echo Remember to clear those from prisma studio that are whole numbers like 1,000
open "https://chrome.google.com/webstore/devconsole/61858c1f-4cbf-4529-89f5-3d80b05e9b4c/djnloioaddlnmagobbcnjpppmbelfocf/analytics/users#:~:text=Weekly%20users%20by%20OS"
echo -e "
\e]8;;https://chrome.google.com/webstore/devconsole/61858c1f-4cbf-4529-89f5-3d80b05e9b4c/djnloioaddlnmagobbcnjpppmbelfocf/analytics/users#:~:text=Weekly%20users%20by%20OS\aFocus for Google Docs\e]8;;\a:
Click \"Export to CSV\" under Weekly users by OS
"
read -p "Press enter when done or type \"skip\" " response
if [[ $response != "skip" ]]; then
    if [[ -f "$HOME/Downloads/Weekly users by OS_djnloioaddlnmagobbcnjpppmbelfocf.csv" ]]; then
        mv "$HOME/Downloads/Weekly users by OS_djnloioaddlnmagobbcnjpppmbelfocf.csv" ~/Downloads/focus-installs.csv
    fi
    $J_PATH/subroutines/update-focus-users.js
else
    echo "Skipped Focus for Google Docs"
fi


# Homework Checker
# echo Remember to clear those from prisma studio that are whole numbers like 1,000
open "https://chrome.google.com/webstore/devconsole/61858c1f-4cbf-4529-89f5-3d80b05e9b4c/aflepcmbhmafadnddmdippaajhjnmohj/analytics/users#:~:text=Weekly%20users%20by%20OS"
echo -e "
\e]8;;hhttps://chrome.google.com/webstore/devconsole/61858c1f-4cbf-4529-89f5-3d80b05e9b4c/aflepcmbhmafadnddmdippaajhjnmohj/analytics/users#:~:text=Weekly%20users%20by%20OS\aHomework Checker\e]8;;\a:
Click \"Export to CSV\" under Weekly users by OS
"
read -p "Press enter when done or type \"skip\" " response
if [[ $response != "skip" ]]; then
    if [[ -f "$HOME/Downloads/Weekly users by OS_aflepcmbhmafadnddmdippaajhjnmohj.csv" ]]; then
        mv "$HOME/Downloads/Weekly users by OS_aflepcmbhmafadnddmdippaajhjnmohj.csv" "$HOME/Downloads/homework-checker-installs.csv"
    fi
    $J_PATH/subroutines/update-homework-checker-users.js
else
    echo Skipped Homework Checker
fi

