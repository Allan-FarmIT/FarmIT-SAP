// Load sample transport providers into localStorage
const transportProviders = [
  {
    "id": 1,
    "name": "Mombasa Transport Co.",
    "contactPerson": "John Mwangi",
    "contactPhone": "+254712345678",
    "email": "john@mombasatransport.co.ke",
    "vehicleTypes": ["Small Truck", "Pickup Truck", "Van"],
    "coverageAreas": ["Mombasa", "Kilifi", "Kwale", "Taita Taveta"],
    "serviceTypes": ["Farm to Market", "Door to Door", "Bulk Transport"],
    "availability": "available",
    "rating": 4.8,
    "totalReviews": 156,
    "isActive": true,
    "pricing": "KES 15 per kg",
    "description": "Reliable transport services across the coastal region. Specializing in fresh produce delivery with temperature-controlled vehicles."
  },
  {
    "id": 2,
    "name": "Nairobi Fresh Logistics",
    "contactPerson": "Mary Wanjiku",
    "contactPhone": "+254723456789",
    "email": "mary@nairobifresh.co.ke",
    "vehicleTypes": ["Refrigerated Truck", "Medium Truck", "Motorcycle"],
    "coverageAreas": ["Nairobi", "Kiambu", "Machakos", "Kajiado"],
    "serviceTypes": ["Cold Chain", "Express Delivery", "Same Day"],
    "availability": "available",
    "rating": 4.6,
    "totalReviews": 203,
    "isActive": true,
    "pricing": "KES 20 per kg + distance",
    "description": "Cold chain specialists ensuring your produce stays fresh. Fast delivery across Nairobi and surrounding counties."
  },
  {
    "id": 3,
    "name": "Central Kenya Carriers",
    "contactPerson": "Peter Kimani",
    "contactPhone": "+254734567890",
    "email": "peter@centralcarriers.co.ke",
    "vehicleTypes": ["Large Truck", "Pickup Truck", "Tuk-Tuk"],
    "coverageAreas": ["Nyeri", "Kirinyaga", "Murang'a", "Nyandarua"],
    "serviceTypes": ["Bulk Transport", "Scheduled Pickup", "Farm to Market"],
    "availability": "busy",
    "rating": 4.5,
    "totalReviews": 89,
    "isActive": true,
    "pricing": "Flat rate KES 5000 minimum",
    "description": "Serving the Central Kenya highlands with reliable bulk transport services. Best rates for large volume shipments."
  },
  {
    "id": 4,
    "name": "Rift Valley Express",
    "contactPerson": "Grace Chebet",
    "contactPhone": "+254745678901",
    "email": "grace@riftvalleyexpress.co.ke",
    "vehicleTypes": ["Medium Truck", "Van", "Motorcycle"],
    "coverageAreas": ["Nakuru", "Eldoret", "Kericho", "Bomet"],
    "serviceTypes": ["Express Delivery", "Next Day", "Door to Door"],
    "availability": "available",
    "rating": 4.7,
    "totalReviews": 134,
    "isActive": true,
    "pricing": "KES 12 per kg",
    "description": "Fast and efficient transport across the Rift Valley. Known for timely deliveries and careful handling of agricultural products."
  },
  {
    "id": 5,
    "name": "Western Kenya Movers",
    "contactPerson": "Daniel Ochieng",
    "contactPhone": "+254756789012",
    "email": "daniel@westernmovers.co.ke",
    "vehicleTypes": ["Small Truck", "Pickup Truck"],
    "coverageAreas": ["Kisumu", "Kakamega", "Bungoma", "Siaya"],
    "serviceTypes": ["Farm to Market", "Bulk Transport"],
    "availability": "available",
    "rating": 4.3,
    "totalReviews": 67,
    "isActive": true,
    "pricing": "Contact for pricing",
    "description": "Serving Western Kenya's agricultural heartland. Competitive rates and flexible scheduling for farmers and buyers."
  }
];

// Store in localStorage
localStorage.setItem('transportProviders', JSON.stringify(transportProviders));
console.log('Transport providers loaded successfully!');
console.log('Total providers:', transportProviders.length);

// Display loaded data
transportProviders.forEach(provider => {
  console.log(`${provider.name} - ${provider.contactPerson} - ${provider.availability}`);
});