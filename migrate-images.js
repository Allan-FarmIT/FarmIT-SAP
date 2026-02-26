/**
 * Direct Cloudinary Migration Script
 * Converts base64 farmer images to Cloudinary URLs
 */

import { v2 as cloudinary } from 'cloudinary';
import { db } from './server/db.js';
import { produceListings } from './shared/schema.js';
import { eq } from 'drizzle-orm';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true
});

async function migrateImages() {
  try {
    console.log('[Migration] Starting Cloudinary migration...');
    
    // Get all listings with potential base64 images
    const listings = await db.select()
      .from(produceListings)
      .where(eq(produceListings.status, 'available'));

    console.log(`[Migration] Found ${listings.length} listings to check`);

    let migratedCount = 0;
    
    for (const listing of listings) {
      if (listing.imageUrls && listing.imageUrls.length > 0) {
        const firstImage = listing.imageUrls[0];
        
        // Only migrate base64 images
        if (firstImage.startsWith('data:image')) {
          console.log(`[Migration] Converting base64 image for farmer ${listing.farmerId} - ${listing.cropName}`);
          
          try {
            const uploadResponse = await cloudinary.uploader.upload(firstImage, {
              folder: 'farmer-produce',
              public_id: `farmer-${listing.farmerId}-${listing.cropName.toLowerCase()}-${Date.now()}`,
              transformation: [
                { width: 800, height: 600, crop: 'fill', quality: 'auto:good' }
              ],
              resource_type: 'image'
            });

            // Update database with Cloudinary URL
            await db.update(produceListings)
              .set({ imageUrls: [uploadResponse.secure_url] })
              .where(eq(produceListings.id, listing.id));
            
            migratedCount++;
            console.log(`[Migration] ✓ Updated farmer ${listing.farmerId} with Cloudinary URL: ${uploadResponse.secure_url}`);
            
          } catch (uploadError) {
            console.log(`[Migration] ✗ Failed to upload image for farmer ${listing.farmerId}:`, uploadError.message);
          }
        } else {
          console.log(`[Migration] - Farmer ${listing.farmerId} already has proper URL: ${firstImage.substring(0, 50)}...`);
        }
      }
    }

    console.log(`[Migration] ✓ Migration completed! ${migratedCount} images migrated to Cloudinary`);
    return { success: true, migratedCount };
    
  } catch (error) {
    console.log('[Migration] ✗ Migration failed:', error);
    return { success: false, error: error.message };
  }
}

// Run migration
migrateImages()
  .then(result => {
    console.log('[Migration] Final result:', result);
    process.exit(0);
  })
  .catch(error => {
    console.error('[Migration] Fatal error:', error);
    process.exit(1);
  });