import java.sql.*;
import java.math.BigDecimal;
public class Query {
    public static void main(String[] args) throws Exception {
        Connection conn = DriverManager.getConnection("jdbc:mysql://localhost:3306/wedplan_db", "root", "Pavani@2236");
        
        // Insert payment for booking 11
        PreparedStatement ps1 = conn.prepareStatement("INSERT INTO payments (booking_id, amount, status, razorpay_payment_id) VALUES (?, ?, ?, ?)");
        ps1.setInt(1, 11);
        ps1.setBigDecimal(2, new BigDecimal("3000.00"));
        ps1.setString(3, "PAID");
        ps1.setString(4, "pay_mock11");
        ps1.executeUpdate();
        
        // Insert payment for booking 12
        PreparedStatement ps2 = conn.prepareStatement("INSERT INTO payments (booking_id, amount, status, razorpay_payment_id) VALUES (?, ?, ?, ?)");
        ps2.setInt(1, 12);
        ps2.setBigDecimal(2, new BigDecimal("4500.00"));
        ps2.setString(3, "PAID");
        ps2.setString(4, "pay_mock12");
        ps2.executeUpdate();
        
        System.out.println("Payments inserted successfully.");
        conn.close();
    }
}
