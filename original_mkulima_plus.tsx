import React, { useState, useEffect } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Search, Phone, MessageSquare, MapPin, Plus, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { useAuth } from "@/hooks/use-auth";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Farmer interface for the listing
interface Farmer {
  id: number;
  name: string;
  phone: string;
  location?: string;
}

// Product listing interface for the API
interface ApiProduct {
  id: number;
  title: string;
  price: string;
  quantity: string;
  unit: string;
  location: string;
  imageUrls: string[];
  category: string;
  description: string;
  status: string;
  farmer: Farmer | null;
}

// Product listing interface for component display
interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  location: string;
  imageUrl: string;
  farmerName: string;
  farmerPhone: string;
  category: string;
  description: string;
}

export default function MkulimaPlus() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFarmer, setSelectedFarmer] = useState<string | null>(null);
  const [showPostDialog, setShowPostDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: '',
    quantity: '',
    unit: '',
    price: '',
    location: ''
  });

  // Fetch products from the produce-listings API
  useEffect(() => {
    async function fetchProduceListings() {
      try {
        setIsLoading(true);
        const response = await fetch('/api/produce-listings');
        
        if (!response.ok) {
          throw new Error('Failed to fetch produce listings');
        }
        
        const data = await response.json();
        
        if (data.success && data.listings && data.listings.length > 0) {
          // Transform API data to our component format
          const formattedProducts: Product[] = data.listings.map((p: ApiProduct) => ({
            id: p.id,
            name: p.title,
            price: parseFloat(p.price),
            quantity: parseFloat(p.quantity),
            unit: p.unit,
            location: p.location,
            // Use first image or placeholder if no images
            imageUrl: p.imageUrls && p.imageUrls.length > 0 
              ? p.imageUrls[0] 
              : "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?q=80&w=1000",
            farmerName: p.farmer ? p.farmer.name : "Unknown Farmer",
            farmerPhone: p.farmer ? p.farmer.phone : "+254000000000",
            category: p.category,
            description: p.description
          }));
          
          setProducts(formattedProducts);
        } else {
          // If no listings found, display default sample products
          // These will only be used if the API returns no products
          setProducts([
            {
              id: 1,
              name: "Fresh Tomatoes",
              price: 120,
              quantity: 50,
              unit: "kg",
              location: "Nyeri",
              imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=1000",
              farmerName: "John Kamau",
              farmerPhone: "+254700000001",
              category: "vegetables",
              description: "Fresh, ripe tomatoes from Nyeri highlands"
            },
            {
              id: 2,
              name: "Organic Potatoes",
              price: 80,
              quantity: 100,
              unit: "kg",
              location: "Nyandarua",
              imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=1000",
              farmerName: "Mary Wanjiku",
              farmerPhone: "+254700000002",
              category: "vegetables",
              description: "Clean, sorted potatoes ready for market"
            }
          ]);
        }
      } catch (error) {
        console.error('Error fetching produce listings:', error);
        toast({
          title: "Error",
          description: "Failed to load produce listings. Please try again.",
          variant: "destructive"
        });
        
        // Load sample products as fallback on error
        setProducts([
          {
            id: 1,
            name: "Fresh Tomatoes",
            price: 120,
            quantity: 50,
            unit: "kg",
            location: "Nyeri",
            imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?q=80&w=1000",
            farmerName: "John Kamau",
            farmerPhone: "+254700000001",
            category: "vegetables",
            description: "Fresh, ripe tomatoes from Nyeri highlands"
          },
          {
            id: 2,
            name: "Organic Potatoes",
            price: 80,
            quantity: 100,
            unit: "kg",
            location: "Nyandarua",
            imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?q=80&w=1000",
            farmerName: "Mary Wanjiku",
            farmerPhone: "+254700000002",
            category: "vegetables",
            description: "Clean, sorted potatoes ready for market"
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchProduceListings();
  }, [toast]);  // Add toast to dependencies since we're using it in the effect

  const categories = ["vegetables", "fruits", "cereals"];

  // This function will now use the device's phone app to directly call the farmer
  const handleCall = (phone: string, farmerName: string) => {
    try {
      // Use tel: protocol for mobile devices
      window.location.href = `tel:${phone}`;
      toast({
        title: "Calling Farmer",
        description: `Connecting you to ${farmerName}`,
      });
    } catch (error) {
      console.error("Failed to initialize call:", error);
      toast({
        title: "Call Failed",
        description: `Could not connect to ${farmerName}. Please try again or use the manual dial option.`,
        variant: "destructive"
      });
    }
  };

  const handleWhatsApp = (phone: string, productName: string) => {
    const message = `Hello, I'm interested in your ${productName} listed on Mkulima Plus.`;
    const whatsappUrl = `https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Enhanced location handler that provides directions from user's location to the farm
  const handleLocation = (location: string, farmName: string, farmerName: string) => {
    // Try to get user's current location for directions
    if (navigator.geolocation) {
      toast({
        title: "Finding Your Location",
        description: "Please allow location access to get directions to the farm"
      });
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // Get directions from current location to the farm
          const userLat = position.coords.latitude;
          const userLng = position.coords.longitude;
          
          // Open Google Maps with directions
          window.open(
            `https://www.google.com/maps/dir/${userLat},${userLng}/${encodeURIComponent(location)}/@${userLat},${userLng},12z/`,
            '_blank'
          );
          
          toast({
            title: "Directions Found",
            description: `Showing directions to ${farmName || farmerName}'s farm`
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Fallback to regular map search if geolocation fails
          window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`, '_blank');
          
          toast({
            title: "Location Access Denied",
            description: "Showing farm location without directions. Enable location for better results.",
          });
        }
      );
    } else {
      // Fallback for browsers that don't support geolocation
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`, '_blank');
    }
  };

  const handleFarmerClick = (farmerName: string) => {
    setSelectedFarmer(farmerName);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const farmerProducts = products.filter(product => product.farmerName === selectedFarmer);

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      
      // Add text fields
      formData.append('title', newProduct.name);
      formData.append('description', newProduct.description);
      formData.append('category', newProduct.category);
      formData.append('quantity', newProduct.quantity);
      formData.append('unit', newProduct.unit);
      formData.append('price', newProduct.price);
      formData.append('location', newProduct.location);
      formData.append('status', 'available');
      
      // Add image files
      const imageInput = document.getElementById('images') as HTMLInputElement;
      if (imageInput && imageInput.files) {
        for (let i = 0; i < imageInput.files.length; i++) {
          formData.append('images', imageInput.files[i]);
        }
      }
      
      // Submit to API
      const response = await fetch('/api/produce-listings', {
        method: 'POST',
        body: formData
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Failed to create produce listing');
      }
      
      toast({
        title: "Success",
        description: "Your produce has been listed successfully",
      });
      
      setShowPostDialog(false);
      setNewProduct({
        name: '',
        description: '',
        category: '',
        quantity: '',
        unit: '',
        price: '',
        location: ''
      });
      
      // Add a small delay to allow the toast to show before reloading
      setTimeout(() => {
        window.location.reload(); // Reload to show the new listing
      }, 1500);
      
    } catch (error) {
      console.error('Error posting produce:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to post produce. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="container mx-auto p-4">
      {/* Search and Filter Section */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search produce..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {categories.map(category => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category === selectedCategory ? null : category)}
              className="whitespace-nowrap"
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </Button>
          ))}
        </div>
        {/* Allow all logged-in users to post produce */}
        {user && (
          <Button onClick={() => setShowPostDialog(true)} className="whitespace-nowrap">
            <Plus className="h-4 w-4 mr-2" />
            Post Produce
          </Button>
        )}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-12">
          <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
          <p className="text-lg font-medium text-center">Loading produce listings...</p>
          <p className="text-sm text-muted-foreground text-center mt-2">
            This may take a moment as we fetch the latest produce from farmers
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="bg-muted rounded-full p-4 mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No produce listings found</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            {searchTerm || selectedCategory 
              ? "Try adjusting your search or filters to find more results"
              : "There are currently no produce listings available. Be the first to post your produce!"}
          </p>
          {user && (
            <Button onClick={() => setShowPostDialog(true)} className="mt-6">
              <Plus className="h-4 w-4 mr-2" />
              Post Your Produce
            </Button>
          )}
        </div>
      ) : (
        /* Products Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProducts.map(product => (
            <Card key={product.id} className="overflow-hidden">
              <div className="relative">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded text-sm">
                  {product.category.charAt(0).toUpperCase() + product.category.slice(1)}
                </div>
              </div>
              <CardHeader className="pb-2">
                <CardTitle className="flex justify-between items-start">
                  <span>{product.name}</span>
                  <span className="text-xl font-bold">
                    KSh {product.price}/{product.unit}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">{product.description}</p>
                  <div className="flex items-center gap-1 text-sm">
                    <MapPin className="h-4 w-4" />
                    {product.location}
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm">
                      <span className="font-medium">Quantity:</span> {product.quantity} {product.unit}
                    </p>
                    <p className="font-medium">
                      Farmer:
                      <button
                        onClick={() => handleFarmerClick(product.farmerName)}
                        className="ml-1 text-primary hover:underline"
                      >
                        {product.farmerName}
                      </button>
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-1 pt-2">
                    <Button
                      variant="outline"
                      className="flex-1 flex items-center justify-center gap-1 min-w-[80px] px-2"
                      onClick={() => handleCall(product.farmerPhone, product.farmerName)}
                    >
                      <Phone className="h-4 w-4" />
                      <span>Call</span>
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 flex items-center justify-center gap-1 min-w-[80px] px-2"
                      onClick={() => handleWhatsApp(product.farmerPhone, product.name)}
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Chat</span>
                    </Button>
                    <Button
                      className="flex-1 flex items-center justify-center gap-1 min-w-[80px] px-2"
                      onClick={() => handleLocation(product.location, product.name, product.farmerName)}
                    >
                      <MapPin className="h-4 w-4" />
                      <span>Directions</span>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Farmer's Products Dialog */}
      <Dialog open={!!selectedFarmer} onOpenChange={() => setSelectedFarmer(null)}>
        <DialogContent className="max-w-[800px]">
          <DialogHeader>
            <DialogTitle>Other Products from {selectedFarmer}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {farmerProducts.map(product => (
              <Card key={product.id} className="overflow-hidden">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-32 object-cover"
                />
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-2">{product.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{product.description}</p>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-bold">KSh {product.price}/{product.unit}</span>
                    <span className="text-sm">{product.quantity} {product.unit} available</span>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 flex items-center justify-center gap-1"
                      onClick={() => handleCall(product.farmerPhone, product.farmerName)}
                    >
                      <Phone className="h-3 w-3" />
                      <span className="text-xs">Call</span>
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 flex items-center justify-center gap-1"
                      onClick={() => handleLocation(product.location, product.name, product.farmerName)}
                    >
                      <MapPin className="h-3 w-3" />
                      <span className="text-xs">Directions</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Post Produce Dialog */}
      <Dialog open={showPostDialog} onOpenChange={setShowPostDialog}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Post New Produce</DialogTitle>
          </DialogHeader>
          <form onSubmit={handlePostSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Produce Name</Label>
                <Input
                  id="name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  placeholder="e.g., Fresh Tomatoes"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  placeholder="Describe your produce..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={newProduct.quantity}
                    onChange={(e) => setNewProduct({...newProduct, quantity: e.target.value})}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="unit">Unit</Label>
                  <Input
                    id="unit"
                    value={newProduct.unit}
                    onChange={(e) => setNewProduct({...newProduct, unit: e.target.value})}
                    placeholder="kg, pieces, etc."
                    required
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="price">Price per Unit (KSh)</Label>
                <Input
                  id="price"
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={newProduct.location}
                  onChange={(e) => setNewProduct({...newProduct, location: e.target.value})}
                  placeholder="e.g., Nyeri"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="images">Product Images</Label>
                <Input
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  className="cursor-pointer"
                  required
                />
                <p className="text-sm text-muted-foreground">Upload clear photos of your produce</p>
              </div>
            </div>

            <DialogFooter>
              <Button type="submit">Post Produce</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}commit dee977e2a806fc6209411b3593006688d629c317
Author: corodrick89 <39906561-corodrick89@users.noreply.replit.com>
Date:   Mon May 12 16:59:54 2025 +0000

    Improve data handling and error reporting for produce listings
    
    Enhance API error handling, logging, and data parsing for produce listings and creation in client/src/components/features/mkulima-plus/index.tsx and server/routes/produce-listings.ts.
    
    Replit-Commit-Author: Agent
    Replit-Commit-Session-Id: 1ebba88c-7488-430a-a64c-68acce0a95ee
    Replit-Commit-Screenshot-Url: https://storage.googleapis.com/screenshot-production-us-central1/ddb35d14-7e45-4ca0-8b9a-8afc80839ef8/f24741fc-629c-4b6b-a949-62a04bd876f8.jpg

diff --git a/client/src/components/features/mkulima-plus/index.tsx b/client/src/components/features/mkulima-plus/index.tsx
index 116ca32..8370379 100644
--- a/client/src/components/features/mkulima-plus/index.tsx
+++ b/client/src/components/features/mkulima-plus/index.tsx
@@ -71,13 +71,30 @@ export default function MkulimaPlus() {
     async function fetchProduceListings() {
       try {
         setIsLoading(true);
-        const response = await fetch('/api/produce-listings');
+        const response = await fetch('/api/produce-listings', {
+          headers: {
+            'Accept': 'application/json',
+            'Content-Type': 'application/json'
+          },
+          credentials: 'same-origin'
+        });
         
         if (!response.ok) {
-          throw new Error('Failed to fetch produce listings');
+          console.error('API response not OK:', response.status, response.statusText);
+          throw new Error(`Failed to fetch produce listings: ${response.status} ${response.statusText}`);
         }
         
-        const data = await response.json();
+        const responseText = await response.text();
+        let data;
+        
+        try {
+          // Try to parse the response as JSON
+          data = JSON.parse(responseText);
+        } catch (parseError) {
+          console.error('Failed to parse API response as JSON:', parseError);
+          console.log('Raw response:', responseText.substring(0, 500)); // Log first 500 chars
+          throw new Error('Failed to parse API response. The server did not return valid JSON.');
+        }
         
         if (data.success && data.listings && data.listings.length > 0) {
           // Transform API data to our component format
@@ -285,13 +302,39 @@ export default function MkulimaPlus() {
       // Submit to API
       const response = await fetch('/api/produce-listings', {
         method: 'POST',
-        body: formData
+        body: formData,
+        // Don't set Content-Type header here, the browser will set it correctly for FormData
+        // with the proper boundary string
+        credentials: 'same-origin'
       });
       
-      const data = await response.json();
-      
       if (!response.ok) {
-        throw new Error(data.message || 'Failed to create produce listing');
+        console.error('API response not OK:', response.status, response.statusText);
+        
+        // Try to get error details
+        const errorText = await response.text();
+        let errorData;
+        
+        try {
+          errorData = JSON.parse(errorText);
+          throw new Error(errorData.message || `Failed to create produce listing: ${response.status}`);
+        } catch (parseError) {
+          console.error('Failed to parse error response:', parseError);
+          console.log('Raw error response:', errorText.substring(0, 500));
+          throw new Error(`Failed to create produce listing: ${response.status} ${response.statusText}`);
+        }
+      }
+      
+      // Parse response carefully
+      const responseText = await response.text();
+      let data;
+      
+      try {
+        data = JSON.parse(responseText);
+      } catch (parseError) {
+        console.error('Failed to parse success response:', parseError);
+        console.log('Raw success response:', responseText.substring(0, 500));
+        throw new Error('Server returned a non-JSON response after successful submission');
       }
       
       toast({
diff --git a/server/routes/produce-listings.ts b/server/routes/produce-listings.ts
index 70e5661..18688fa 100644
--- a/server/routes/produce-listings.ts
+++ b/server/routes/produce-listings.ts
@@ -68,6 +68,12 @@ function checkAuth(req: express.Request, res: express.Response, next: express.Ne
  */
 router.get('/', async (req, res) => {
   try {
+    console.log('[Server] GET /api/produce-listings request received');
+    console.log('[Server] Headers:', req.headers);
+    
+    // Always ensure Content-Type is set for API responses
+    res.setHeader('Content-Type', 'application/json');
+    
     // Parse and validate query parameters
     const search = req.query.search as string | undefined;
     const category = req.query.category as string | undefined;
@@ -76,9 +82,12 @@ router.get('/', async (req, res) => {
     const location = req.query.location as string | undefined;
     const filterUserId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
     
-    // Get the requesting user's info
-    const user = req.user as any;
+    console.log('[Server] Query parameters:', { search, category, minPrice, maxPrice, location, filterUserId });
+    
+    // Get the requesting user's info - don't fail if no user
+    const user = req.user as any || null;
     const isAdmin = user?.role === 'admin';
+    console.log('[Server] User context:', user ? { id: user.id, role: user.role } : 'Not authenticated');
     
     // Prepare query to get produce listings with farmer details
     const query = db
@@ -154,7 +163,13 @@ router.get('/', async (req, res) => {
     });
   } catch (error) {
     console.error("Error fetching produce listings:", error);
-    res.status(500).json({ success: false, message: "Failed to fetch produce listings" });
+    
+    // Make sure we always return a proper JSON response
+    res.status(500).json({ 
+      success: false, 
+      message: "Failed to fetch produce listings",
+      error: error instanceof Error ? error.message : "Unknown error" 
+    });
   }
 });
 
@@ -177,16 +192,35 @@ router.get('/', async (req, res) => {
  */
 router.post('/', checkAuth, upload.array('images', 5), async (req, res) => {
   try {
+    console.log('[Server] POST /api/produce-listings request received');
+    console.log('[Server] Headers:', req.headers);
+    
+    // Always ensure Content-Type is set for API responses
+    res.setHeader('Content-Type', 'application/json');
+    
     // Get the user from the session
     const user = req.user as any;
+    if (!user || !user.id) {
+      console.error('[Server] User authentication failed:', user);
+      return res.status(401).json({ 
+        success: false, 
+        message: "Authentication required or session expired. Please log in again." 
+      });
+    }
+    
     const farmerId = user.id;
+    console.log('[Server] User context:', { id: user.id, role: user.role });
     
     // Parse the request body
     const listingData = req.body;
+    console.log('[Server] Request body:', listingData);
     
     // Handle file uploads and add imageUrls
-    const files = req.files as Express.Multer.File[];
-    const imageUrls = files ? files.map(file => `/uploads/produce/${file.filename}`) : [];
+    const files = req.files as Express.Multer.File[] || [];
+    console.log('[Server] Uploaded files:', files.map(f => f.filename));
+    const imageUrls = files.length > 0 
+      ? files.map(file => `/uploads/produce/${file.filename}`) 
+      : ["/uploads/produce/default-produce.jpg"]; // Provide a default image
     
     // Parse numeric values that might be sent as strings from forms
     if (listingData.price) listingData.price = parseFloat(listingData.price);
@@ -196,7 +230,7 @@ router.post('/', checkAuth, upload.array('images', 5), async (req, res) => {
     listingData.status = "available";
     
     // Log the incoming data for debugging
-    console.log('[Server] Produce listing data received:', {
+    console.log('[Server] Produce listing data processed:', {
       ...listingData,
       farmerId,
       imageUrls
