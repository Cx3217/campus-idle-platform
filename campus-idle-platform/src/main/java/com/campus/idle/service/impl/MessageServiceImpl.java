package com.campus.idle.service.impl;

import com.campus.idle.entity.Message;
import com.campus.idle.service.MessageService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class MessageServiceImpl implements MessageService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "message.json";

    @Override
    public List<Message> list() {
        try {
            return jsonFileUtil.readFile(FILE, Message.class, true);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public Message getById(Long id) {
        List<Message> list = list();
        if (list == null) {
            return null;
        }
        Optional<Message> opt = list.stream()
                .filter(item -> id.equals(item.getId()))
                .findFirst();
        return opt.orElse(null);
    }

    @Override
    public void add(Message message) {
        List<Message> list = list();
        if (list == null) {
            list = new java.util.ArrayList<>();
        }
        message.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(message);
        jsonFileUtil.writeFile(FILE, list);
    }

    @Override
    public void update(Message message) {
        List<Message> list = list();
        if (list == null) {
            return;
        }
        for (int i = 0; i < list.size(); i++) {
            Message old = list.get(i);
            if (message.getId().equals(old.getId())) {
                list.set(i, message);
                break;
            }
        }
        jsonFileUtil.writeFile(FILE, list);
    }

}