package com.campus.idle.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;

import javax.websocket.OnClose;
import javax.websocket.OnMessage;
import javax.websocket.OnOpen;
import javax.websocket.Session;
import javax.websocket.server.PathParam;
import javax.websocket.server.ServerEndpoint;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArraySet;

@Controller
@RequestMapping("/ws")
@ServerEndpoint("/ws/{userId}")
public class WsNoticeController {

    private Session session;
    private String userId;
    private static CopyOnWriteArraySet<WsNoticeController> webSocketSet = new CopyOnWriteArraySet<>();
    private static Map<String, Session> sessionMap = new HashMap<>();

    @OnOpen
    public void onOpen(Session session, @PathParam("userId") String userId) {
        this.session = session;
        this.userId = userId;
        webSocketSet.add(this);
        sessionMap.put(userId, session);
    }

    @OnClose
    public void onClose() {
        webSocketSet.remove(this);
        sessionMap.remove(userId);
    }

    @OnMessage
    public void onMessage(String message) {
    }

    public static void sendMsg(String userId, String message) {
        Session session = sessionMap.get(userId);
        if (session != null && session.isOpen()) {
            try {
                session.getBasicRemote().sendText(message);
            } catch (IOException e) {
                e.printStackTrace();
            }
        }
    }
}