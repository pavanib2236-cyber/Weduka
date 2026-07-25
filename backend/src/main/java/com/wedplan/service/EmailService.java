package com.wedplan.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Async
    public void sendEmail(String to, String subject, String text) {
        System.out.println("\n========== EMAIL INTERCEPT ==========");
        System.out.println("To: " + to);
        System.out.println("Subject: " + subject);
        System.out.println("Content: \n" + text);
        System.out.println("=====================================\n");

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("weduka.app@gmail.com");
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            System.out.println("Email sent successfully to " + to);
        } catch (Exception e) {
            System.err.println("FAILED TO SEND EMAIL: " + e.getMessage());
            System.err.println("Note: If using Gmail, you must generate an 'App Password' in your Google Account security settings instead of using your normal password.");
        }
    }
}
