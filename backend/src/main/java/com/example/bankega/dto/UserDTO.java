package com.example.bankega.dto;

import com.example.bankega.enums.Role;
import lombok.Data;

@Data
public class UserDTO {

    private String username;
    private String password;
    private Role role;
}
