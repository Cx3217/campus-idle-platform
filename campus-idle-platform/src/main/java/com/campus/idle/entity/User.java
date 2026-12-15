package com.campus.idle.entity;

import lombok.Data;
import java.util.Date;

@Data
public class User {
    private Long id;
    private String username;
    private String password;
    private String avatar;
    private String nickname;
    private String intro;
    private String department;
    private String grade;
    private Integer role;
    private Integer status;
    private Date createTime;
    private Date updateTime;
}