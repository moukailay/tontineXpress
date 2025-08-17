package com.tontine.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.boot.test.context.TestConfiguration;


@TestConfiguration
public class DisableCommandLineRunnerConfiguration {

    @Bean
    public CommandLineRunner disableRunner() {
        // Ce bean est défini pour éviter l'exécution de tout code dans le CommandLineRunner
        return args -> {
            // Ne rien faire
        };
    }
}
