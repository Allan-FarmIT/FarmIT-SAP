/**
 * Enhanced Agropests Seeds Scraper
 * Scrapes products from pages 2-40 of the seeds subcategory
 */

import puppeteer from 'puppeteer';
import { db } from './server/db.js';
import { agrovetProducts } from './shared/schema.js';
import { eq } from 'drizzle-orm';

const AGROPESTS_USER_ID = 62;
const BASE_URL = 'https://agropests.com/products/subcategories/seeds';
const START_PAGE = 2;
const END_PAGE = 40;

async function scrapeAgrovestSeeds() {
  let browser;
  const allProducts = [];
  
  try {
    console.log(`Starting Agropests seeds scraping from page ${START_PAGE} to ${END_PAGE}...`);
    
    // Launch browser with stealth settings
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox', 
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    });
    
    const page = await browser.newPage();
    
    // Set realistic user agent and headers
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    await page.setViewport({ width: 1366, height: 768 });
    
    // Add extra headers to avoid detection
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
    });
    
    // Loop through all pages
    for (let pageNum = START_PAGE; pageNum <= END_PAGE; pageNum++) {
      try {
        const url = `${BASE_URL}?page=${pageNum}`;
        console.log(`Scraping page ${pageNum}: ${url}`);
        
        await page.goto(url, { 
          waitUntil: 'networkidle2',
          timeout: 30000 
        });
        
        // Wait for products to load
        await page.waitForTimeout(2000);
        
        // Check if page has products
        const hasProducts = await page.evaluate(() => {
          const productElements = document.querySelectorAll(
            '.product-item, .product-card, .product, [class*="product"], .item, .card'
          );
          return productElements.length > 0;
        });
        
        if (!hasProducts) {
          console.log(`No products found on page ${pageNum}, stopping...`);
          break;
        }
        
        // Extract products from current page
        const pageProducts = await page.evaluate(() => {
          // Try multiple selectors to find products
          const selectors = [
            '.product-item',
            '.product-card', 
            '.product',
            '[class*="product"]',
            '.item',
            '.card',
            '.col-md-4',
            '.col-lg-3',
            '[data-product]'
          ];
          
          let productElements = [];
          for (const selector of selectors) {
            productElements = document.querySelectorAll(selector);
            if (productElements.length > 0) break;
          }
          
          const extractedProducts = [];
          
          productElements.forEach(element => {
            try {
              // Extract product name from various possible locations
              const nameSelectors = [
                'h2', 'h3', 'h4', 'h5',
                '.product-title', 
                '.product-name',
                '.title',
                '.name',
                '[class*="title"]',
                '[class*="name"]',
                'a[title]'
              ];
              
              let name = '';
              for (const selector of nameSelectors) {
                const nameEl = element.querySelector(selector);
                if (nameEl) {
                  name = nameEl.textContent?.trim() || nameEl.getAttribute('title')?.trim() || '';
                  if (name) break;
                }
              }
              
              // Extract price
              const priceSelectors = [
                '.price', 
                '.cost',
                '.amount',
                '[class*="price"]',
                '[class*="cost"]'
              ];
              
              let price = '';
              for (const selector of priceSelectors) {
                const priceEl = element.querySelector(selector);
                if (priceEl) {
                  const priceText = priceEl.textContent || '';
                  const priceMatch = priceText.match(/[\d,]+\.?\d*/);
                  if (priceMatch) {
                    price = priceMatch[0].replace(/,/g, '');
                    break;
                  }
                }
              }
              
              // Extract image URL
              const imgEl = element.querySelector('img');
              let imageUrl = '';
              if (imgEl) {
                imageUrl = imgEl.src || imgEl.getAttribute('data-src') || '';
                // Convert relative URLs to absolute
                if (imageUrl && imageUrl.startsWith('/')) {
                  imageUrl = 'https://agropests.com' + imageUrl;
                }
              }
              
              // Extract description
              const descSelectors = [
                '.description',
                '.excerpt', 
                '.summary',
                'p',
                '[class*="desc"]'
              ];
              
              let description = '';
              for (const selector of descSelectors) {
                const descEl = element.querySelector(selector);
                if (descEl) {
                  description = descEl.textContent?.trim() || '';
                  if (description && description.length > 10) break;
                }
              }
              
              // Extract product link for more details
              const linkEl = element.querySelector('a[href]');
              const productLink = linkEl ? linkEl.href : '';
              
              if (name && name.length > 2) {
                extractedProducts.push({
                  name: name,
                  price: price || '0',
                  description: description.substring(0, 500),
                  imageUrl: imageUrl,
                  productLink: productLink,
                  category: 'seeds',
                  type: 'seeds'
                });
              }
            } catch (error) {
              console.log('Error extracting product:', error);
            }
          });
          
          return extractedProducts;
        });
        
        console.log(`Found ${pageProducts.length} products on page ${pageNum}`);
        allProducts.push(...pageProducts);
        
        // Add delay between requests to be respectful
        await page.waitForTimeout(1000 + Math.random() * 2000);
        
      } catch (error) {
        console.log(`Error scraping page ${pageNum}:`, error.message);
        continue;
      }
    }
    
    console.log(`Total products scraped: ${allProducts.length}`);
    
    // Remove duplicates based on product name
    const uniqueProducts = allProducts.filter((product, index, self) => 
      index === self.findIndex(p => p.name.toLowerCase().trim() === product.name.toLowerCase().trim())
    );
    
    console.log(`Unique products after deduplication: ${uniqueProducts.length}`);
    
    // Clear existing Agropests seed products
    console.log('Clearing existing Agropests seed products...');
    await db.delete(agrovetProducts)
      .where(eq(agrovetProducts.userId, AGROPESTS_USER_ID))
      .where(eq(agrovetProducts.category, 'seeds'));
    
    // Insert new products into database
    console.log('Inserting scraped seed products into database...');
    let successCount = 0;
    
    for (const product of uniqueProducts) {
      try {
        await db.insert(agrovetProducts).values({
          userId: AGROPESTS_USER_ID,
          name: product.name,
          category: 'seeds',
          type: 'seeds',
          description: product.description || `High-quality ${product.name} seeds from Agropests Solutions.`,
          price: product.price || '0',
          unit: 'packet',
          availability: 'available',
          imageUrls: product.imageUrl ? [product.imageUrl] : [],
          company: 'Agropests Solutions'
        });
        
        successCount++;
        if (successCount % 10 === 0) {
          console.log(`✓ Added ${successCount} products so far...`);
        }
      } catch (error) {
        console.log(`✗ Error adding ${product.name}:`, error.message);
      }
    }
    
    console.log(`Successfully added ${successCount} Agropests seed products to database`);
    
  } catch (error) {
    console.error('Scraping error:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Run the scraper
scrapeAgrovestSeeds()
  .then(() => {
    console.log('Seeds scraping completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('Seeds scraping failed:', error);
    process.exit(1);
  });

export { scrapeAgrovestSeeds };