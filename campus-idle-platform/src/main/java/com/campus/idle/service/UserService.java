package com.campus.idle.service;

import com.campus.idle.entity.User;
import java.util.List;

public interface UserService {
    List<User> list();
    User login(String username, String password);
    boolean register(User user);
    void update(User user);
    User getById(Long id);
}