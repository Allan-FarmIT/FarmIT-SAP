import { v2 as cloudinary } from 'cloudinary';
import { db } from './server/db';
import { produceListings } from './shared/schema';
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
    
    const listings = await db.select()
      .from(produceListings)
      .where(eq(produceListings.status, 'available'));

    console.log(`[Migration] Found ${listings.length} listings to check`);

    let migratedCount = 0;
    
    for (const listing of listings) {
      if (listing.imageUrls && listing.imageUrls.length > 0) {
        const firstImage = listing.imageUrls[0];
        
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

            await db.update(produceListings)
              .set({ imageUrls: [uploadResponse.secure_url] })
              .where(eq(produceListings.id, listing.id));
            
            migratedCount++;
            console.log(`[Migration] Updated farmer ${listing.farmerId} with Cloudinary URL: ${uploadResponse.secure_url.substring(0, 60)}...`);
            
          } catch (uploadError: any) {
            console.log(`[Migration] Failed to upload image for farmer ${listing.farmerId}:`, uploadError.message);
          }
        } else {
          console.log(`[Migration] Farmer ${listing.farmerId} already has proper URL`);
        }
      }
    }

    console.log(`[Migration] Migration completed! ${migratedCount} images migrated to Cloudinary`);
    return { success: true, migratedCount };
    
  } catch (error) {
    console.log('[Migration] Migration failed:', error);
    return { success: false, error };
  }
}

migrateImages()
  .then(result => {
    console.log('[Migration] Final result:', result);
    process.exit(0);
  })
  .catch(error => {
    console.error('[Migration] Fatal error:', error);
    process.exit(1);
  });