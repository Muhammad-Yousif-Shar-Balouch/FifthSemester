// backend/seed.js - Script to populate database with sample data
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const Resource = require('./models/Resource');
const Comment = require('./models/Comment');

const DB_URI = process.env.MONGODB_URI;

// Sample data - Lahore, Pakistan locations with realistic resources
const sampleResources = [
    // BOOKS
    {
        title: 'Clean Code by Robert Martin',
        description: 'A Handbook of Agile Software Craftsmanship. Essential reading for any serious programmer. Book is in excellent condition with minimal wear.',
        category: 'Book',
        owner: 'Ahmed Khan',
        ownerEmail: 'ahmed@example.com',
        phone: '+92-300-1234567',
        address: 'Gulberg III, Lahore',
        location: { type: 'Point', coordinates: [74.3587, 31.5204] },
        isAvailable: true,
        averageRating: 4.9,
        totalRatings: 8,
        views: 145,
        images: [
            { url: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400', filename: 'book1.jpg' },
            { url: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400', filename: 'book1-2.jpg' }
        ]
    },
    {
        title: 'The Pragmatic Programmer',
        description: 'From Journeyman to Master - Classic programming book covering best practices. Great condition, no markings.',
        category: 'Book',
        owner: 'Sara Ali',
        ownerEmail: 'sara@example.com',
        phone: '+92-301-9876543',
        address: 'DHA Phase 5, Lahore',
        location: { type: 'Point', coordinates: [74.3707, 31.4697] },
        isAvailable: true,
        averageRating: 4.8,
        totalRatings: 6,
        views: 128,
        images: [
            { url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400', filename: 'book2.jpg' },
            { url: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400', filename: 'book2-2.jpg' }
        ]
    },
    {
        title: 'Introduction to Algorithms (CLRS)',
        description: 'The comprehensive guide to algorithms by Cormen, Leiserson, Rivest, and Stein. Perfect for CS students and interview prep.',
        category: 'Book',
        owner: 'Usman Tariq',
        ownerEmail: 'usman@example.com',
        address: 'Johar Town, Lahore',
        location: { type: 'Point', coordinates: [74.3063, 31.4700] },
        isAvailable: true,
        averageRating: 5.0,
        totalRatings: 12,
        views: 198,
        images: [
            { url: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400', filename: 'book3.jpg' }
        ]
    },
    {
        title: 'JavaScript: The Good Parts',
        description: 'Douglas Crockford\'s guide to JavaScript best practices. Essential for web developers. Lightly used.',
        category: 'Book',
        owner: 'Fatima Malik',
        phone: '+92-333-4567890',
        address: 'Model Town, Lahore',
        location: { type: 'Point', coordinates: [74.3294, 31.4847] },
        isAvailable: true,
        averageRating: 4.7,
        totalRatings: 9,
        views: 167,
        images: [
            { url: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400', filename: 'book4.jpg' },
            { url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400', filename: 'book4-2.jpg' },
            { url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400', filename: 'book4-3.jpg' }
        ]
    },
    {
        title: 'Design Patterns: Gang of Four',
        description: 'Elements of Reusable Object-Oriented Software. Classic software engineering book. Some highlighting but great condition.',
        category: 'Book',
        owner: 'Hassan Raza',
        ownerEmail: 'hassan@example.com',
        address: 'Wapda Town, Lahore',
        location: { type: 'Point', coordinates: [74.2733, 31.4167] },
        isAvailable: true,
        averageRating: 4.6,
        totalRatings: 7,
        views: 134,
        images: [
            { url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400', filename: 'book5.jpg' }
        ]

    },
    
    // TOOLS
    {
        title: 'Bosch Professional Power Drill',
        description: '18V cordless drill with 2 batteries, charger, and 50-piece accessory kit. Barely used, like new condition. Perfect for DIY projects.',
        category: 'Tool',
        owner: 'Ali Hassan',
        ownerEmail: 'ali@example.com',
        phone: '+92-302-1122334',
        address: 'Faisal Town, Lahore',
        location: { type: 'Point', coordinates: [74.2830, 31.4486] },
        isAvailable: true,
        averageRating: 4.9,
        totalRatings: 11,
        views: 203,
        images: [
            { url: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=400', filename: 'drill1.jpg' },
            { url: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?w=400', filename: 'drill2.jpg' },
            { url: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=400', filename: 'drill3.jpg' }
        ]
    },
    {
        title: 'Complete Carpentry Tool Set',
        description: 'Professional carpenter\'s toolbox with hammer, saws, chisels, levels, measuring tape, and more. 25+ quality tools.',
        category: 'Tool',
        owner: 'Bilal Ahmed',
        phone: '+92-305-9988776',
        address: 'Cantt Area, Lahore',
        location: { type: 'Point', coordinates: [74.3692, 31.5513] },
        isAvailable: true,
        averageRating: 4.8,
        totalRatings: 14,
        views: 187,
        images: [
            { url: 'https://images.unsplash.com/photo-1416339442236-8ceb164046f8?w=400', filename: 'tools1.jpg' },
            { url: 'https://images.unsplash.com/photo-1551027090-48a0c7c8d9c4?w=400', filename: 'tools2.jpg' }
        ]
    },
    {
        title: 'Gardening Tools Bundle',
        description: 'Complete gardening set: spade, rake, hoe, pruning shears, trowel, watering can, and gloves. Everything for your garden.',
        category: 'Tool',
        owner: 'Ayesha Siddiqui',
        ownerEmail: 'ayesha@example.com',
        phone: '+92-304-7788990',
        address: 'Bahria Town, Lahore',
        location: { type: 'Point', coordinates: [74.2311, 31.3726] },
        isAvailable: true,
        averageRating: 4.5,
        totalRatings: 8,
        views: 156,
        images: [
            { url: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400', filename: 'garden1.jpg' },
            { url: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400', filename: 'garden2.jpg' }
        ]
    },
    {
        title: 'Mechanic\'s Socket Wrench Set',
        description: '120-piece socket set with metric and standard sizes. Includes ratchets, extensions, and carrying case. Professional grade.',
        category: 'Tool',
        owner: 'Imran Shah',
        ownerEmail: 'imran@example.com',
        phone: '+92-306-5544332',
        address: 'Township, Lahore',
        location: { type: 'Point', coordinates: [74.3379, 31.4524] },
        isAvailable: true,
        averageRating: 4.7,
        totalRatings: 10,
        views: 178,
        images: [
            { url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=400', filename: 'wrench1.jpg' }
        ]
    },
    {
        title: 'Painting & Decorating Kit',
        description: 'Complete painting set with brushes, rollers, trays, drop cloths, painter\'s tape, and extension pole. All you need!',
        category: 'Tool',
        owner: 'Zara Khan',
        phone: '+92-308-3344556',
        address: 'Gulberg II, Lahore',
        location: { type: 'Point', coordinates: [74.3501, 31.5149] },
        isAvailable: true,
        averageRating: 4.6,
        totalRatings: 9,
        views: 143,
        images: [
            { url: 'https://images.unsplash.com/photo-1572363459374-5b54ce3c4c68?w=400', filename: 'paint1.jpg' },
            { url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400', filename: 'paint2.jpg' }
        ]
    },

    // SERVICES
    {
        title: 'Professional Home Cleaning',
        description: 'Expert cleaning service for homes and apartments. Deep cleaning, regular maintenance, move-in/out cleaning. Eco-friendly products.',
        category: 'Service',
        owner: 'Sana Malik',
        ownerEmail: 'sana@example.com',
        phone: '+92-311-2233445',
        address: 'DHA Phase 6, Lahore',
        location: { type: 'Point', coordinates: [74.3850, 31.4720] },
        isAvailable: true,
        averageRating: 4.9,
        totalRatings: 23,
        views: 287,
        images: [
            { url: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400', filename: 'clean1.jpg' },
            { url: 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=400', filename: 'clean2.jpg' }
        ]
    },
    {
        title: 'Computer Repair & IT Support',
        description: 'Expert laptop/desktop repair, software installation, virus removal, data recovery, network setup. Home/office service available.',
        category: 'Service',
        owner: 'Kamran Ali',
        ownerEmail: 'kamran@example.com',
        phone: '+92-312-5566778',
        address: 'Iqbal Town, Lahore',
        location: { type: 'Point', coordinates: [74.2907, 31.5016] },
        isAvailable: true,
        averageRating: 4.8,
        totalRatings: 19,
        views: 245,
        images: [
            { url: 'https://images.unsplash.com/photo-1487017159836-4e23ece2e4cf?w=400', filename: 'computer1.jpg' }
        ]
    },
    {
        title: 'Professional Photography Services',
        description: 'Event photography, portraits, product photography, and videography. 5+ years experience. Affordable packages available.',
        category: 'Service',
        owner: 'Hina Ahmed',
        ownerEmail: 'hina@example.com',
        phone: '+92-313-7788990',
        address: 'Garden Town, Lahore',
        location: { type: 'Point', coordinates: [74.3123, 31.4956] },
        isAvailable: true,
        averageRating: 5.0,
        totalRatings: 31,
        views: 412,
        images: [
            { url: 'https://images.unsplash.com/photo-1554080353-a576cf803bda?w=400', filename: 'photo1.jpg' },
            { url: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?w=400', filename: 'photo2.jpg' },
            { url: 'https://images.unsplash.com/photo-1606857521015-7f9fcf423740?w=400', filename: 'photo3.jpg' }
        ]
    },
    {
        title: 'Plumbing & Pipe Fitting',
        description: 'Licensed plumber for all residential and commercial needs. Leak repairs, installations, drain cleaning. Emergency service available.',
        category: 'Service',
        owner: 'Tahir Mahmood',
        phone: '+92-314-9988776',
        address: 'Shalimar Town, Lahore',
        location: { type: 'Point', coordinates: [74.2512, 31.5953] },
        isAvailable: true,
        averageRating: 4.7,
        totalRatings: 17,
        views: 223,
        images: [
            { url: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=400', filename: 'plumb1.jpg' }
        ]
    },
    {
        title: 'AC Repair & Maintenance',
        description: 'Air conditioning installation, repair, and annual maintenance. All brands serviced. Fast response time and fair pricing.',
        category: 'Service',
        owner: 'Shahid Iqbal',
        ownerEmail: 'shahid@example.com',
        phone: '+92-315-1122334',
        address: 'Allama Iqbal Town, Lahore',
        location: { type: 'Point', coordinates: [74.2761, 31.5108] },
        isAvailable: true,
        averageRating: 4.6,
        totalRatings: 15,
        views: 198,
        images: [
            { url: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?w=400', filename: 'ac1.jpg' },
            { url: 'https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?w=400', filename: 'ac2.jpg' }
        ]
    },

    // SKILLS
    {
        title: 'Full Stack Web Development Course',
        description: 'Learn MERN stack (MongoDB, Express, React, Node.js). Build real projects. 3-month intensive course. Job placement assistance.',
        category: 'Skill',
        owner: 'Dr. Zainab Khan',
        ownerEmail: 'zainab@example.com',
        phone: '+92-307-6655443',
        address: 'Defence, Lahore',
        location: { type: 'Point', coordinates: [74.3943, 31.4800] },
        isAvailable: true,
        averageRating: 5.0,
        totalRatings: 27,
        views: 356,
        images: [
            { url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400', filename: 'code1.jpg' },
            { url: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=400', filename: 'code2.jpg' }
        ]
    },
    {
        title: 'Graphic Design & UI/UX Training',
        description: 'Master Adobe Creative Suite (Photoshop, Illustrator, XD). Learn UI/UX principles. Portfolio building included. Industry expert.',
        category: 'Skill',
        owner: 'Fahad Hussain',
        ownerEmail: 'fahad@example.com',
        phone: '+92-316-4455667',
        address: 'Cavalry Ground, Lahore',
        location: { type: 'Point', coordinates: [74.3512, 31.4623] },
        isAvailable: true,
        averageRating: 4.9,
        totalRatings: 21,
        views: 298,
        images: [
            { url: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400', filename: 'design1.jpg' }
        ]
    },
    {
        title: 'English Language Tutoring',
        description: 'IELTS/TOEFL preparation, spoken English, business communication. Cambridge certified instructor. Online/in-person classes.',
        category: 'Skill',
        owner: 'Maryam Noor',
        ownerEmail: 'maryam@example.com',
        phone: '+92-317-8899001',
        address: 'EME Society, Lahore',
        location: { type: 'Point', coordinates: [74.3234, 31.4267] },
        isAvailable: true,
        averageRating: 4.8,
        totalRatings: 18,
        views: 267,
        images: [
            { url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400', filename: 'english1.jpg' },
            { url: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400', filename: 'english2.jpg' }
        ]
    },
    {
        title: 'Digital Marketing Masterclass',
        description: 'SEO, Social Media Marketing, Google Ads, Content Marketing, Analytics. Hands-on projects. Certificate provided. 6 weeks.',
        category: 'Skill',
        owner: 'Asad Raza',
        ownerEmail: 'asad@example.com',
        phone: '+92-318-2233445',
        address: 'Valencia Town, Lahore',
        location: { type: 'Point', coordinates: [74.2145, 31.4012] },
        isAvailable: true,
        averageRating: 4.7,
        totalRatings: 16,
        views: 234,
        images: [
            { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400', filename: 'market1.jpg' }
        ]
    },
    {
        title: 'Python Programming & Data Science',
        description: 'Learn Python from scratch, pandas, NumPy, data visualization, machine learning basics. Perfect for beginners and intermediates.',
        category: 'Skill',
        owner: 'Nida Shah',
        ownerEmail: 'nida@example.com',
        phone: '+92-319-5566778',
        address: 'Lake City, Lahore',
        location: { type: 'Point', coordinates: [74.2456, 31.4156] },
        isAvailable: true,
        averageRating: 5.0,
        totalRatings: 24,
        views: 345,
        images: [
            { url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400', filename: 'python1.jpg' },
            { url: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400', filename: 'python2.jpg' }
        ]
    },

    // OTHER
    {
        title: 'Wedding Decorations Package',
        description: 'Complete wedding decoration items: backdrop, centerpieces, fairy lights, artificial flowers, table cloths. Available for rent.',
        category: 'Other',
        owner: 'Rabia Khalid',
        ownerEmail: 'rabia@example.com',
        phone: '+92-320-6677889',
        address: 'Nasheman Iqbal, Lahore',
        location: { type: 'Point', coordinates: [74.2890, 31.4678] },
        isAvailable: true,
        averageRating: 4.8,
        totalRatings: 13,
        views: 189,
        images: [
            { url: 'https://images.unsplash.com/photo-1519167758481-83f29da8fd26?w=400', filename: 'wedding1.jpg' },
            { url: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=400', filename: 'wedding2.jpg' },
            { url: 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=400', filename: 'wedding3.jpg' }
        ]
    },
    {
        title: 'Camping & Hiking Gear',
        description: '4-person tent, sleeping bags, portable stove, cooler, backpacks, headlamps. Everything for outdoor adventures. Rent or buy.',
        category: 'Other',
        owner: 'Adnan Malik',
        ownerEmail: 'adnan@example.com',
        phone: '+92-321-9988001',
        address: 'Paragon City, Lahore',
        location: { type: 'Point', coordinates: [74.2123, 31.3823] },
        isAvailable: true,
        averageRating: 4.6,
        totalRatings: 11,
        views: 176,
        images: [
            { url: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?w=400', filename: 'camp1.jpg' },
            { url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400', filename: 'camp2.jpg' }
        ]
    },
    {
        title: 'Party Sound System',
        description: 'Professional PA system with speakers, mixer, microphones, and lights. Perfect for events, weddings, parties. Delivery available.',
        category: 'Other',
        owner: 'Faisal Aziz',
        phone: '+92-322-1122334',
        address: 'Samanabad, Lahore',
        location: { type: 'Point', coordinates: [74.3234, 31.5312] },
        isAvailable: true,
        averageRating: 4.9,
        totalRatings: 16,
        views: 234,
        images: [
            { url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400', filename: 'sound1.jpg' }
        ]
    },
    {
        title: 'Baby Items Bundle',
        description: 'Gently used baby crib, stroller, high chair, play mat, and toys. Excellent condition. Great for new parents. Affordable price.',
        category: 'Other',
        owner: 'Amna Tariq',
        ownerEmail: 'amna@example.com',
        phone: '+92-323-4455667',
        address: 'Green Town, Lahore',
        location: { type: 'Point', coordinates: [74.2645, 31.4523] },
        isAvailable: true,
        averageRating: 4.7,
        totalRatings: 9,
        views: 143,
        images: [
            { url: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400', filename: 'baby1.jpg' },
            { url: 'https://images.unsplash.com/photo-1522771930-78848d9293e8?w=400', filename: 'baby2.jpg' }
        ]
    },
    {
        title: 'Sports Equipment Collection',
        description: 'Cricket bat & ball, football, badminton set, yoga mat, dumbbells (5-20 lbs). Great for fitness enthusiasts. Individual items available.',
        category: 'Other',
        owner: 'Hamza Yousaf',
        ownerEmail: 'hamza@example.com',
        phone: '+92-324-7788990',
        address: 'Tech Society, Lahore',
        location: { type: 'Point', coordinates: [74.2934, 31.4089] },
        isAvailable: true,
        averageRating: 4.5,
        totalRatings: 8,
        views: 167,
        images: [
            { url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400', filename: 'sport1.jpg' },
            { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400', filename: 'sport2.jpg' }
        ]
    }
];

const sampleComments = [
    { username: 'John Doe', text: 'Great quality tool! Very helpful owner.', rating: 5 },
    { username: 'Sarah Ali', text: 'Excellent service, highly recommended!', rating: 5 },
    { username: 'Mike Chen', text: 'Good product but could be cheaper.', rating: 4 },
    { username: 'Aisha Khan', text: 'Very professional and punctual.', rating: 5 },
    { username: 'Omar Farooq', text: 'Decent quality, served the purpose well.', rating: 4 }
];

async function seedDatabase() {
    try {
        // Connect to database
        await mongoose.connect(DB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Resource.deleteMany({});
        await Comment.deleteMany({});
        console.log('🗑️  Cleared existing data');

        // Insert resources
        const insertedResources = await Resource.insertMany(sampleResources);
        console.log(`✅ Inserted ${insertedResources.length} resources`);

        // Add comments to some resources
        for (let i = 0; i < Math.min(5, insertedResources.length); i++) {
            const resource = insertedResources[i];
            const numComments = Math.floor(Math.random() * 3) + 2; // 2-4 comments

            for (let j = 0; j < numComments; j++) {
                const comment = sampleComments[Math.floor(Math.random() * sampleComments.length)];
                await Comment.create({
                    resourceId: resource._id,
                    ...comment
                });
            }
        }

        console.log('✅ Added sample comments');
        console.log('\n🎉 Database seeded successfully!');
        console.log(`📊 Total resources: ${insertedResources.length}`);
        console.log('🌐 You can now start the server and explore the platform!\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

// Run the seed function
seedDatabase();
