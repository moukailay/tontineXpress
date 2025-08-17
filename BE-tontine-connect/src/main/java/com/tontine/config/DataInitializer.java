package com.tontine.config;

import com.tontine.models.Role;
import com.tontine.repository.RoleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer {

    @Bean
    public CommandLineRunner initRoles(RoleRepository roleRepository) {
        return args -> {
            if (!roleRepository.existsByAuthority("USER")) {
                roleRepository.save(new Role("USER"));
            }
            if (!roleRepository.existsByAuthority("ADMIN")) {
                roleRepository.save(new Role("ADMIN"));
            }
            System.out.println(roleRepository.findByAuthority("USER").toString()
            );
        };

    }
}
