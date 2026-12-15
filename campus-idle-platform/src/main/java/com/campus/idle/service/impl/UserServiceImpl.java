package com.campus.idle.service.impl;

import com.alibaba.fastjson2.JSON;
import com.campus.idle.entity.User;
import com.campus.idle.service.UserService;
import com.campus.idle.util.JsonFileUtil;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {

    @Resource
    private JsonFileUtil jsonFileUtil;

    private static final String FILE = "user.json";

    @Override
    public List<User> list() {
        try {
            Object obj = jsonFileUtil.readFile(FILE, Object.class);
            if(obj instanceof List<?>){
                // 先拿到 List<JSONObject>，再转成 List<User>
                String jsonStr = JSON.toJSONString(obj);
                return JSON.parseArray(jsonStr, User.class);
            }
            return new ArrayList<>();
        } catch (Exception e) {
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    @Override
    public User getById(Long id) {
        List<User> list = list();
        Optional<User> optionalUser = list.stream()
                .filter(u -> id.equals(u.getId()))
                .findFirst();
        return optionalUser.orElse(null);
    }

    @Override
    public boolean register(User user) {
        List<User> list = list();
        for (User u : list) {
            if (u.getUsername().equals(user.getUsername())) {
                return false;
            }
        }
        user.setId(Long.valueOf(jsonFileUtil.nextId()));
        list.add(user);
        jsonFileUtil.writeFile(FILE, list);
        return true;
    }

    @Override
    public User login(String username, String password) {
        List<User> list = list();
        if (list == null || username == null || password == null) return null;
        // 兼容两种存储：明文直接比对；或数据库里存的是密码的 MD5（如 admin 历史上存过 MD5）
        String md5 = md5(password);
        Optional<User> userOptional = list.stream()
                .filter(u -> username.equals(u.getUsername()))
                .filter(u -> {
                    String stored = u.getPassword();
                    if (stored == null) return false;
                    return stored.equals(password) || stored.equals(md5);
                })
                .findFirst();
        return userOptional.orElse(null);
    }

    private String md5(String s) {
        try {
            java.security.MessageDigest md = java.security.MessageDigest.getInstance("MD5");
            byte[] bytes = md.digest(s.getBytes("UTF-8"));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b & 0xff));
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }

    @Override
    public void update(User user) {
        List<User> list = list();
        for (int i = 0; i < list.size(); i++) {
            User oldUser = list.get(i);
            if (oldUser.getId().equals(user.getId())) {
                list.set(i, user);
                break;
            }
        }
        jsonFileUtil.writeFile(FILE, list);
    }
}