import java.sql.*;
import java.math.BigDecimal;

public class SeedVendors {
    public static void main(String[] args) throws Exception {
        Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/wedplan_db", "root", "Pavani@2236");
        
        // Get Vendor Role ID
        int roleId = 2;
        ResultSet rsRole = conn.createStatement().executeQuery("SELECT id FROM roles WHERE name='VENDOR'");
        if(rsRole.next()) roleId = rsRole.getInt(1);
        
        String[][] vendorData = {
            {"photo@wedplan.com", "Lumina Photography", "Photography", "New York", "/vendors/photo.jpg", "Lumina Photography Studio", "8500.00"},
            {"catering@wedplan.com", "Gourmet Bites", "Catering", "Los Angeles", "/vendors/catering.jpg", "Premium 3-Course Wedding Feast", "12000.00"},
            {"decor@wedplan.com", "Ethereal Decor", "Decoration", "Chicago", "/vendors/decor.jpg", "Full Venue Floral & Lighting Decor", "5500.00"},
            {"dj@wedplan.com", "SoundWave DJ", "DJ & Entertainment", "Miami", "/vendors/dj.jpg", "6-Hour Premium DJ & MC Package", "2000.00"},
            {"makeup@wedplan.com", "Bridal Glow Makeup", "Makeup", "Austin", "/vendors/makeup.jpg", "Bridal Hair & Airbrush Makeup", "850.00"}
        };
        
        for (String[] v : vendorData) {
            String email = v[0];
            String name = v[1];
            String category = v[2];
            String city = v[3];
            String img = v[4];
            String serviceName = v[5];
            String price = v[6];
            
            // 1. Check if user exists
            ResultSet rsUser = conn.createStatement().executeQuery("SELECT id FROM users WHERE email='" + email + "'");
            int userId = -1;
            if (rsUser.next()) {
                userId = rsUser.getInt(1);
            } else {
                PreparedStatement ps = conn.prepareStatement("INSERT INTO users (email, password_hash, full_name, phone, role_id) VALUES (?, ?, ?, ?, ?)", Statement.RETURN_GENERATED_KEYS);
                ps.setString(1, email);
                ps.setString(2, "password");
                ps.setString(3, name);
                ps.setString(4, "555-0000");
                ps.setInt(5, roleId);
                ps.executeUpdate();
                ResultSet generatedKeys = ps.getGeneratedKeys();
                if (generatedKeys.next()) userId = generatedKeys.getInt(1);
            }
            
            // 2. Check if vendor exists
            ResultSet rsVendor = conn.createStatement().executeQuery("SELECT id FROM vendors WHERE user_id=" + userId);
            int vendorId = -1;
            if (rsVendor.next()) {
                vendorId = rsVendor.getInt(1);
            } else {
                PreparedStatement ps = conn.prepareStatement("INSERT INTO vendors (user_id, business_name, category, city, portfolio_url, image_url, rating, verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", Statement.RETURN_GENERATED_KEYS);
                ps.setInt(1, userId);
                ps.setString(2, name);
                ps.setString(3, category);
                ps.setString(4, city);
                ps.setString(5, img); // portfolio
                ps.setString(6, img); // image
                ps.setDouble(7, 4.9);
                ps.setBoolean(8, true);
                ps.executeUpdate();
                ResultSet generatedKeys = ps.getGeneratedKeys();
                if (generatedKeys.next()) vendorId = generatedKeys.getInt(1);
            }
            
            // 3. Check if service exists
            ResultSet rsService = conn.createStatement().executeQuery("SELECT id FROM vendor_services WHERE vendor_id=" + vendorId);
            if (!rsService.next()) {
                PreparedStatement ps = conn.prepareStatement("INSERT INTO vendor_services (vendor_id, service_name, description, price, image_url) VALUES (?, ?, ?, ?, ?)");
                ps.setInt(1, vendorId);
                ps.setString(2, serviceName);
                ps.setString(3, "Professional " + category + " services for your special day.");
                ps.setBigDecimal(4, new BigDecimal(price));
                ps.setString(5, img);
                ps.executeUpdate();
            }
            System.out.println("Seeded vendor: " + name);
        }
        
        conn.close();
    }
}
