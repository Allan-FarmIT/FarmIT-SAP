#!/bin/bash

# Create a clean version of the dashboard by removing the broken sections
sed -n '1,594p' client/src/pages/enterprise-dashboard.tsx > temp-dashboard.tsx
echo "" >> temp-dashboard.tsx

# Add the end of file from the working settings section
sed -n '898,$p' client/src/pages/enterprise-dashboard.tsx >> temp-dashboard.tsx

# Replace the original file
mv temp-dashboard.tsx client/src/pages/enterprise-dashboard.tsx

echo "Fixed enterprise dashboard file"