package com.campus.idle.service;

import com.campus.idle.entity.Message;
import java.util.List;

public interface MessageService {
    List<Message> list();
    void add(Message message);
    void update(Message message);
    Message getById(Long id);
}