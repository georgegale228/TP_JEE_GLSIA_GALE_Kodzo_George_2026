package com.example.bankega.config;

import com.example.bankega.entity.Client;
import com.example.bankega.entity.User;
import com.example.bankega.enums.Role;
import com.example.bankega.repository.ClientRepository;
import com.example.bankega.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ClientRepository clientRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Always check for admin user
        if (!userRepository.existsByUsername("admin@ega.com")) {
            // Create admin client
            Client adminClient = new Client();
            adminClient.setNom("Admin");
            adminClient.setPrenom("Admin");
            adminClient.setCourriel("admin@ega.com");
            adminClient.setTel("0000000000");
            adminClient.setAdresse("Admin Address");
            adminClient.setNationalite("Togo");
            adminClient.setSexe("M");
            adminClient.setDateNais(java.time.LocalDate.of(1990, 1, 1));
            clientRepository.save(adminClient);

            // Create admin user
            User adminUser = new User();
            adminUser.setUsername("admin@ega.com");
            adminUser.setPassword(passwordEncoder.encode("admin123"));
            adminUser.setRole(Role.ADMIN);
            adminUser.setClient(adminClient);
            userRepository.save(adminUser);

            System.out.println("Admin user created: username=admin@ega.com, password=admin123");
        }
    }
}
