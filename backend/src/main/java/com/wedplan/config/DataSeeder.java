package com.wedplan.config;

import com.wedplan.entity.Role;
import com.wedplan.entity.User;
import com.wedplan.entity.Vendor;
import com.wedplan.repository.RoleRepository;
import com.wedplan.repository.UserRepository;
import com.wedplan.repository.VendorRepository;
import com.wedplan.repository.VendorServiceRepository;
import com.wedplan.entity.VendorService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final VendorRepository vendorRepository;
    private final VendorServiceRepository vendorServiceRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, RoleRepository roleRepository,
                      VendorRepository vendorRepository, VendorServiceRepository vendorServiceRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.vendorRepository = vendorRepository;
        this.vendorServiceRepository = vendorServiceRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedRoles();
        
        // Seed Admin if it doesn't exist
        if (userRepository.findByEmail("admin@wedplan.com").isEmpty()) {
            Role adminRole = roleRepository.findByName("ADMIN").orElseThrow();
            User admin = new User();
            admin.setEmail("admin@wedplan.com");
            admin.setPasswordHash(passwordEncoder.encode("admin123"));
            admin.setFullName("System Admin");
            admin.setPhone("0000000000");
            admin.setRole(adminRole);
            userRepository.save(admin);
            System.out.println("Admin user seeded.");
        }

        // Only seed vendors if no vendors exist
        if (vendorRepository.count() == 0) {
            seedUsersAndVendors();
            System.out.println("Default Data Seeded Successfully!");
        }

        seedMoreVendors();

        // Backfill existing services if missing category
        List<VendorService> allServices = vendorServiceRepository.findAll();
        for (VendorService vs : allServices) {
            if (vs.getCategory() == null && vs.getVendor() != null) {
                vs.setCategory(vs.getVendor().getCategory());
                vendorServiceRepository.save(vs);
            }
        }
    }

    private void forceSeedServices() {
        // Force update portfolio URLs for all vendors
        List<Vendor> allVendors = vendorRepository.findAll();
        for (Vendor v : allVendors) {
            if (v.getBusinessName().contains("Grand Royal Mandapam")) v.setPortfolioUrl("https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80");
            else if (v.getBusinessName().contains("Crystal Clear")) v.setPortfolioUrl("https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80");
            else if (v.getBusinessName().contains("Glasshouse")) v.setPortfolioUrl("https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80");
            else if (v.getBusinessName().contains("Glamorous Touch")) v.setPortfolioUrl("https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80");
            else if (v.getBusinessName().contains("Royal Feast")) v.setPortfolioUrl("https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80");
            else if (v.getBusinessName().contains("Enchanted Decors")) v.setPortfolioUrl("https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80");
            else if (v.getBusinessName().contains("Pulse Entertainment")) v.setPortfolioUrl("https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80");
            vendorRepository.save(v);
        }

        // Find existing vendor services and update them with images if empty
        List<VendorService> allServices = vendorServiceRepository.findAll();
        for (VendorService s : allServices) {
            if (s.getServiceName().contains("Mandapam")) s.setImageUrl("https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80");
            else if (s.getServiceName().contains("Photography")) s.setImageUrl("https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=800&q=80");
            else if (s.getServiceName().contains("Glasshouse")) s.setImageUrl("https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80");
            else if (s.getServiceName().contains("Bridal Makeup")) s.setImageUrl("https://images.unsplash.com/photo-1516975080661-46b0854d50f8?auto=format&fit=crop&w=800&q=80");
            else if (s.getServiceName().contains("Buffet")) s.setImageUrl("https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80");
            else if (s.getServiceName().contains("Decor")) s.setImageUrl("https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80");
            else if (s.getServiceName().contains("Sangeet")) s.setImageUrl("https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80");
            vendorServiceRepository.save(s);
        }
        
        // Add new services if not present
        if (vendorServiceRepository.count() < 18) {
            List<Vendor> vendors = vendorRepository.findAll();
            for (Vendor v : vendors) {
                if (v.getBusinessName().contains("Grand Royal Mandapam")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Reception Evening Package");
                    s.setPrice(new java.math.BigDecimal("3500.00"));
                    s.setDescription("Evening access for grand reception with special lighting arrangements.");
                    s.setImageUrl("https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                } else if (v.getBusinessName().contains("Crystal Clear")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Pre-Wedding Cinematic Video");
                    s.setPrice(new java.math.BigDecimal("1800.00"));
                    s.setDescription("A beautiful cinematic story of the couple, shot at exotic locations.");
                    s.setImageUrl("https://images.unsplash.com/photo-1527011045970-36e7683935ad?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                } else if (v.getBusinessName().contains("Glasshouse")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Intimate Garden Setting");
                    s.setPrice(new java.math.BigDecimal("3000.00"));
                    s.setDescription("Perfect for Haldi or Mehendi, surrounded by blooming flora.");
                    s.setImageUrl("https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                } else if (v.getBusinessName().contains("Glamorous Touch")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Bridesmaid Group Makeup");
                    s.setPrice(new java.math.BigDecimal("1200.00"));
                    s.setDescription("Makeup and styling for up to 5 bridesmaids.");
                    s.setImageUrl("https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                } else if (v.getBusinessName().contains("Royal Feast")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Live Desert & Chaat Counter");
                    s.setPrice(new java.math.BigDecimal("2500.00"));
                    s.setDescription("Dedicated live counters for street food and exotic desserts.");
                    s.setImageUrl("https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                } else if (v.getBusinessName().contains("Enchanted Decors")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Vintage Lighting & Drapes");
                    s.setPrice(new java.math.BigDecimal("1800.00"));
                    s.setDescription("Elegant vintage-style string lights and premium fabric drapes.");
                    s.setImageUrl("https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                } else if (v.getBusinessName().contains("Pulse Entertainment")) {
                    VendorService s = new VendorService();
                    s.setVendor(v);
                    s.setServiceName("Reception After-Party");
                    s.setPrice(new java.math.BigDecimal("900.00"));
                    s.setDescription("Late-night EDM and Bollywood remixes for the ultimate after-party.");
                    s.setImageUrl("https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80");
                    vendorServiceRepository.save(s);
                }
            }
        }
    }

    private void seedRoles() {
        if (roleRepository.count() == 0) {
            Role admin = new Role(); admin.setName("ADMIN");
            Role vendor = new Role(); vendor.setName("VENDOR");
            Role customer = new Role(); customer.setName("CUSTOMER");
            roleRepository.saveAll(List.of(admin, vendor, customer));
        }
    }

    private void seedUsersAndVendors() {
        Role vendorRole = roleRepository.findByName("VENDOR").orElseThrow();
        Role customerRole = roleRepository.findByName("CUSTOMER").orElseThrow();

        // Seed Customers
        for (int i = 1; i <= 20; i++) {
            User customer = new User();
            customer.setEmail("customer" + i + "@wedplan.com");
            customer.setPasswordHash(passwordEncoder.encode("password123"));
            customer.setFullName("Mock Customer " + i);
            customer.setPhone("98765000" + String.format("%02d", i));
            customer.setRole(customerRole);
            userRepository.save(customer);
        }

        // Seed Vendor 1: Grand Royal Mandapam
        User vendorUser1 = new User();
        vendorUser1.setEmail("grandroyal@wedplan.com");
        vendorUser1.setPasswordHash(passwordEncoder.encode("password123"));
        vendorUser1.setFullName("Raj Kumar");
        vendorUser1.setPhone("9876543210");
        vendorUser1.setRole(vendorRole);
        vendorUser1 = userRepository.save(vendorUser1);

        Vendor vendor1 = new Vendor();
        vendor1.setUser(vendorUser1);
        vendor1.setBusinessName("Grand Royal Mandapam");
        vendor1.setCategory("Venue");
        vendor1.setCity("Mumbai");
        vendor1.setPortfolioUrl("https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80");
        vendor1.setVerified(true);
        vendor1.setRating(4.9);
        vendorRepository.save(vendor1);

        VendorService service1 = new VendorService();
        service1.setVendor(vendor1);
        service1.setServiceName("Full Day Mandapam Rental");
        service1.setPrice(new java.math.BigDecimal("5000.00"));
        service1.setDescription("Premium full day access to the grand hall including basic decoration.");
        service1.setImageUrl("https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80");
        vendorServiceRepository.save(service1);

        VendorService service1_2 = new VendorService();
        service1_2.setVendor(vendor1);
        service1_2.setServiceName("Reception Evening Package");
        service1_2.setPrice(new java.math.BigDecimal("3500.00"));
        service1_2.setDescription("Evening access for grand reception with special lighting arrangements.");
        service1_2.setImageUrl("https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=800&q=80");
        vendorServiceRepository.save(service1_2);

        // Seed Vendor 2: Crystal Clear Photography
        User vendorUser2 = new User();
        vendorUser2.setEmail("crystalclear@wedplan.com");
        vendorUser2.setPasswordHash(passwordEncoder.encode("password123"));
        vendorUser2.setFullName("Sophia Lee");
        vendorUser2.setPhone("9876543211");
        vendorUser2.setRole(vendorRole);
        vendorUser2 = userRepository.save(vendorUser2);

        Vendor vendor2 = new Vendor();
        vendor2.setUser(vendorUser2);
        vendor2.setBusinessName("Crystal Clear Photography");
        vendor2.setCategory("Photography");
        vendor2.setCity("Mumbai");
        vendor2.setPortfolioUrl("https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80");
        vendor2.setVerified(true);
        vendor2.setRating(4.8);
        vendorRepository.save(vendor2);

        VendorService service2 = new VendorService();
        service2.setVendor(vendor2);
        service2.setServiceName("Premium Photography Package");
        service2.setPrice(new java.math.BigDecimal("2500.00"));
        service2.setDescription("Full coverage from pre-wedding to reception, including drone shots.");
        service2.setImageUrl("https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80");
        vendorServiceRepository.save(service2);

        VendorService service2_2 = new VendorService();
        service2_2.setVendor(vendor2);
        service2_2.setServiceName("Pre-Wedding Cinematic Video");
        service2_2.setPrice(new java.math.BigDecimal("1800.00"));
        service2_2.setDescription("A beautiful cinematic story of the couple, shot at exotic locations.");
        service2_2.setImageUrl("https://images.unsplash.com/photo-1527011045970-36e7683935ad?auto=format&fit=crop&w=800&q=80");
        vendorServiceRepository.save(service2_2);

        // Seed Vendor 3: Modern Glass Venue
        User vendorUser3 = new User();
        vendorUser3.setEmail("modernglass@wedplan.com");
        vendorUser3.setPasswordHash(passwordEncoder.encode("password123"));
        vendorUser3.setFullName("Aiden White");
        vendorUser3.setPhone("9876543212");
        vendorUser3.setRole(vendorRole);
        vendorUser3 = userRepository.save(vendorUser3);

        Vendor vendor3 = new Vendor();
        vendor3.setUser(vendorUser3);
        vendor3.setBusinessName("The Glasshouse Venue");
        vendor3.setCategory("Venue");
        vendor3.setCity("Delhi");
        vendor3.setPortfolioUrl("https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80");
        vendor3.setVerified(true);
        vendor3.setRating(4.7);
        vendorRepository.save(vendor3);

        VendorService service3 = new VendorService();
        service3.setVendor(vendor3);
        service3.setServiceName("Glasshouse Exclusive Booking");
        service3.setPrice(new java.math.BigDecimal("8000.00"));
        service3.setDescription("Exclusive 2-day booking of the entire glasshouse estate.");
        service3.setImageUrl("https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=800&q=80");
        vendorServiceRepository.save(service3);

        VendorService service3_2 = new VendorService();
        service3_2.setVendor(vendor3);
        service3_2.setServiceName("Intimate Garden Setting");
        service3_2.setPrice(new java.math.BigDecimal("3000.00"));
        service3_2.setDescription("Perfect for Haldi or Mehendi, surrounded by blooming flora.");
        service3_2.setImageUrl("https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=800&q=80");
        vendorServiceRepository.save(service3_2);
    }

    private void seedMoreVendors() {
        Role vendorRole = roleRepository.findByName("VENDOR").orElseThrow();

        // Makeup Artist
        if (userRepository.findByEmail("glamorous@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("glamorous@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("Priya Sharma");
            user.setPhone("9876543301");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Glamorous Touch Makeup");
            vendor.setCategory("Makeup");
            vendor.setCity("Mumbai");
            vendor.setPortfolioUrl("https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80");
            vendor.setVerified(true);
            vendor.setRating(4.9);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Bridal Makeup Package");
            service.setPrice(new java.math.BigDecimal("800.00"));
            service.setDescription("Airbrush bridal makeup including hair styling and draping.");
            service.setImageUrl("https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=800&q=80");
            vendorServiceRepository.save(service);
        }

        // Caterer
        if (userRepository.findByEmail("royalfeast@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("royalfeast@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("Chef Rakesh");
            user.setPhone("9876543302");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Royal Feast Caterers");
            vendor.setCategory("Catering");
            vendor.setCity("Delhi");
            vendor.setPortfolioUrl("https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80");
            vendor.setVerified(true);
            vendor.setRating(4.8);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Premium Wedding Buffet");
            service.setPrice(new java.math.BigDecimal("15000.00"));
            service.setDescription("500-person capacity grand buffet with multi-cuisine live counters.");
            service.setImageUrl("https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80");
            vendorServiceRepository.save(service);
        }

        // Decorator
        if (userRepository.findByEmail("enchanted@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("enchanted@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("Neha Singh");
            user.setPhone("9876543303");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Enchanted Decors");
            vendor.setCategory("Decoration");
            vendor.setCity("Mumbai");
            vendor.setPortfolioUrl("https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80");
            vendor.setVerified(true);
            vendor.setRating(4.7);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Floral Fantasy Decor");
            service.setPrice(new java.math.BigDecimal("3500.00"));
            service.setDescription("Complete stage and hall decoration using exotic imported flowers.");
            service.setImageUrl("https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80");
            vendorServiceRepository.save(service);
        }

        // DJ
        if (userRepository.findByEmail("pulsedj@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("pulsedj@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("DJ Kabir");
            user.setPhone("9876543304");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Pulse Entertainment DJ");
            vendor.setCategory("DJ & Entertainment");
            vendor.setCity("Goa");
            vendor.setPortfolioUrl("https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80");
            vendor.setVerified(true);
            vendor.setRating(5.0);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Sangeet Night Package");
            service.setPrice(new java.math.BigDecimal("1200.00"));
            service.setDescription("6 hours of continuous mixing, includes premium sound system and laser lights.");
            service.setImageUrl("https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80");
            vendorServiceRepository.save(service);
        }

        // Videography
        if (userRepository.findByEmail("cinematic@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("cinematic@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("Arjun Patel");
            user.setPhone("9876543305");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Cinematic Souls Videography");
            vendor.setCategory("Videography");
            vendor.setCity("Mumbai");
            vendor.setPortfolioUrl("/vendors/video.jpg");
            vendor.setVerified(true);
            vendor.setRating(4.9);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Wedding Documentary");
            service.setPrice(new java.math.BigDecimal("3500.00"));
            service.setDescription("4K cinematic video coverage of your entire wedding journey.");
            service.setImageUrl("/vendors/video.jpg");
            vendorServiceRepository.save(service);
        }

        // Lighting
        if (userRepository.findByEmail("illuminate@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("illuminate@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("Karan Mehta");
            user.setPhone("9876543306");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Illuminate Event Lighting");
            vendor.setCategory("Lighting");
            vendor.setCity("Delhi");
            vendor.setPortfolioUrl("/vendors/lighting.jpg");
            vendor.setVerified(true);
            vendor.setRating(4.8);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Premium Ambient Lighting");
            service.setPrice(new java.math.BigDecimal("1500.00"));
            service.setDescription("Intelligent LED uplighting and romantic chandelier setups.");
            service.setImageUrl("/vendors/lighting.jpg");
            vendorServiceRepository.save(service);
        }

        // Invitations
        if (userRepository.findByEmail("royalcards@wedplan.com").isEmpty()) {
            User user = new User();
            user.setEmail("royalcards@wedplan.com");
            user.setPasswordHash(passwordEncoder.encode("password123"));
            user.setFullName("Simran Kaur");
            user.setPhone("9876543307");
            user.setRole(vendorRole);
            user = userRepository.save(user);

            Vendor vendor = new Vendor();
            vendor.setUser(user);
            vendor.setBusinessName("Royal Invites & Co.");
            vendor.setCategory("Invitations");
            vendor.setCity("Goa");
            vendor.setPortfolioUrl("/vendors/invitations.jpg");
            vendor.setVerified(true);
            vendor.setRating(4.9);
            vendorRepository.save(vendor);

            VendorService service = new VendorService();
            service.setVendor(vendor);
            service.setServiceName("Custom Foil Invitations");
            service.setPrice(new java.math.BigDecimal("400.00"));
            service.setDescription("Luxury velvet and gold foil invitations (set of 100).");
            service.setImageUrl("/vendors/invitations.jpg");
            vendorServiceRepository.save(service);
        }
    }
}
