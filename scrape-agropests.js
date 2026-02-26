/**
 * Agropests Solutions Website Scraper
 * Extracts product information from agropests.co.ke and adds to database
 */

import puppeteer from 'puppeteer';
import { db } from './server/db.js';
import { agrovetProducts } from './shared/schema.js';
import { eq } from 'drizzle-orm';

const AGROPESTS_USER_ID = 62;
const BASE_URL = 'https://agropests.co.ke';

async function scrapeAgrovestProducts() {
  let browser;
  
  try {
    console.log('Starting Agropests website scraping...');
    
    // Launch browser
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    
    // Navigate to main products page
    console.log('Navigating to Agropests website...');
    await page.goto(`${BASE_URL}/products`, { 
      waitUntil: 'networkidle2',
      timeout: 30000 
    });
    
    // Wait for products to load
    await page.waitForTimeout(3000);
    
    // Extract product information
    console.log('Extracting product data...');
    const products = await page.evaluate(() => {
      const productElements = document.querySelectorAll('.product-item, .woocommerce-LoopProduct-link, .product, [class*="product"]');
      const extractedProducts = [];
      
      productElements.forEach(element => {
        try {
          // Extract product name
          const nameElement = element.querySelector('h2, h3, .product-title, .woocommerce-loop-product__title, [class*="title"]');
          const name = nameElement ? nameElement.textContent.trim() : '';
          
          // Extract price
          const priceElement = element.querySelector('.price, .woocommerce-Price-amount, [class*="price"]');
          let price = '';
          if (priceElement) {
            price = priceElement.textContent.replace(/[^\d.]/g, '');
          }
          
          // Extract image
          const imgElement = element.querySelector('img');
          const imageUrl = imgElement ? imgElement.src : '';
          
          // Extract description or category
          const descElement = element.querySelector('.product-description, .short-description, p');
          const description = descElement ? descElement.textContent.trim() : '';
          
          // Determine category based on product name and description
          let category = 'other';
          const text = (name + ' ' + description).toLowerCase();
          
          if (text.includes('seed') || text.includes('variety')) {
            category = 'seeds';
          } else if (text.includes('fertilizer') || text.includes('dap') || text.includes('npk') || text.includes('urea')) {
            category = 'fertilizer';
          } else if (text.includes('pesticide') || text.includes('insecticide') || text.includes('herbicide') || text.includes('fungicide')) {
            category = 'pesticide';
          } else if (text.includes('organic')) {
            category = 'organic';
          }
          
          if (name && name.length > 2) {
            extractedProducts.push({
              name: name,
              price: price || '0',
              description: description.substring(0, 500),
              category: category,
              imageUrl: imageUrl,
              availability: 'available'
            });
          }
        } catch (error) {
          console.log('Error extracting product:', error);
        }
      });
      
      return extractedProducts;
    });
    
    console.log(`Found ${products.length} products on main page`);
    
    // Try to find additional product pages or categories
    const categoryLinks = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll('a[href*="category"], a[href*="product"], .category-link'));
      return links.map(link => ({
        url: link.href,
        text: link.textContent.trim()
      })).filter(link => 
        link.url.includes('agropests.co.ke') && 
        !link.url.includes('#') &&
        link.text.length > 0
      );
    });
    
    // Scrape additional category pages
    for (const link of categoryLinks.slice(0, 10)) { // Limit to 10 additional pages
      try {
        console.log(`Scraping category: ${link.text}`);
        await page.goto(link.url, { waitUntil: 'networkidle2', timeout: 15000 });
        await page.waitForTimeout(2000);
        
        const categoryProducts = await page.evaluate(() => {
          // Same extraction logic as above
          const productElements = document.querySelectorAll('.product-item, .woocommerce-LoopProduct-link, .product, [class*="product"]');
          const extractedProducts = [];
          
          productElements.forEach(element => {
            try {
              const nameElement = element.querySelector('h2, h3, .product-title, .woocommerce-loop-product__title, [class*="title"]');
              const name = nameElement ? nameElement.textContent.trim() : '';
              
              const priceElement = element.querySelector('.price, .woocommerce-Price-amount, [class*="price"]');
              let price = '';
              if (priceElement) {
                price = priceElement.textContent.replace(/[^\d.]/g, '');
              }
              
              const imgElement = element.querySelector('img');
              const imageUrl = imgElement ? imgElement.src : '';
              
              const descElement = element.querySelector('.product-description, .short-description, p');
              const description = descElement ? descElement.textContent.trim() : '';
              
              let category = 'other';
              const text = (name + ' ' + description).toLowerCase();
              
              if (text.includes('seed') || text.includes('variety')) {
                category = 'seeds';
              } else if (text.includes('fertilizer') || text.includes('dap') || text.includes('npk') || text.includes('urea')) {
                category = 'fertilizer';
              } else if (text.includes('pesticide') || text.includes('insecticide') || text.includes('herbicide') || text.includes('fungicide')) {
                category = 'pesticide';
              } else if (text.includes('organic')) {
                category = 'organic';
              }
              
              if (name && name.length > 2) {
                extractedProducts.push({
                  name: name,
                  price: price || '0',
                  description: description.substring(0, 500),
                  category: category,
                  imageUrl: imageUrl,
                  availability: 'available'
                });
              }
            } catch (error) {
              console.log('Error extracting category product:', error);
            }
          });
          
          return extractedProducts;
        });
        
        products.push(...categoryProducts);
      } catch (error) {
        console.log(`Error scraping category ${link.text}:`, error);
      }
    }
    
    // Remove duplicates based on product name
    const uniqueProducts = products.filter((product, index, self) => 
      index === self.findIndex(p => p.name.toLowerCase() === product.name.toLowerCase())
    );
    
    console.log(`Total unique products found: ${uniqueProducts.length}`);
    
    // Clear existing Agropests products
    console.log('Clearing existing Agropests products...');
    await db.delete(agrovetProducts).where(eq(agrovetProducts.userId, AGROPESTS_USER_ID));
    
    // Insert new products into database
    console.log('Inserting scraped products into database...');
    for (const product of uniqueProducts) {
      try {
        await db.insert(agrovetProducts).values({
          userId: AGROPESTS_USER_ID,
          name: product.name,
          category: product.category,
          type: product.category,
          description: product.description,
          price: product.price,
          unit: 'unit', // Default unit
          availability: product.availability,
          imageUrls: product.imageUrl ? [product.imageUrl] : []
        });
        
        console.log(`✓ Added: ${product.name}`);
      } catch (error) {
        console.log(`✗ Error adding ${product.name}:`, error.message);
      }
    }
    
    console.log(`Successfully added ${uniqueProducts.length} Agropests products to database`);
    
  } catch (error) {
    console.error('Scraping error:', error);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

// Run the scraper
scrapeAgrovestProducts()
  .then(() => {
    console.log('Scraping completed successfully');
    process.exit(0);
  })
  .catch(error => {
    console.error('Scraping failed:', error);
    process.exit(1);
  });

export { scrapeAgrovestProducts };