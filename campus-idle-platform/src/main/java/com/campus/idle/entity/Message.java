package com.campus.idle.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Message {
    private Long id;
    private Long sendUserId;
    private Long recvUserId;
    private String content;
    private Integer isRead;
    private Date createTime;

    /* 前端 message 页面字段兼容：read / time */
    private Integer read;
    private String time;

    /* 会话展示字段（Controller 组装，不持久化到消息本体也无妨） */
    private String otherName;
    private Long otherId;

    public Integer getRead() { return read != null ? read : isRead; }
    public void setRead(Integer read) { this.read = read; }
    public String getTime() { return time; }
    public void setTime(String time) { this.time = time; }
    public void setIsRead(Integer isRead) { this.isRead = isRead; }
}
