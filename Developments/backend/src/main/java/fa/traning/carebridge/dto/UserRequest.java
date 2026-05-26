package fa.traning.carebridge.dto;

import lombok.Data;

@Data
public class UserRequest {
    private String username;
    private String password;
    private String email;
    private String phoneNumber;
    private String roleName;
    private String fullName;
}
