package com.tontine;

import com.tontine.models.ApplicationUser;
import com.tontine.models.Role;
import com.tontine.models.TontineGroup;
import com.tontine.repository.RoleRepository;
import com.tontine.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.HashSet;
import java.util.Set;


@SpringBootApplication
public class TontineApplication {

	public static void main(String[] args) {
		SpringApplication.run(TontineApplication.class, args);
	}

//	@Bean
//	CommandLineRunner run(RoleRepository roleRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
//		return args -> {
//			if (roleRepository.findByAuthority("ADMIN").isPresent()) return;
//			Role admninRole = roleRepository.save(new Role("ADMIN"));
//			roleRepository.save(new Role("USER"));
//s
//			Set<Role> roles = new HashSet<>();
//			roles.add(admninRole);
//
//			Set<TontineGroup> groups = new HashSet<>();
//
//			ApplicationUser admin = new ApplicationUser(1L, "admin", passwordEncoder.encode("password"), "admin@gmail.com","", roles, new HashSet<>());
//
//			userRepository.save(admin);
//		};
//	}

}
