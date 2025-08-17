package com.tontine.dao;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegistrationDAO {
    private String username;
    private String password;
    private String email;
    private String phoneNumber;
    private String profilePictureUrl;
}
