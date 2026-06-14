package org.example.service;


import org.example.entity.User;

public interface UserService {
    User login(String username,String password);

    boolean register(User user);

    User getUserById(Long id);

    boolean updateUser(User user);
}
