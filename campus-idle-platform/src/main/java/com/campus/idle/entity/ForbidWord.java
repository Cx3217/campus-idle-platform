package com.campus.idle.entity;

import lombok.Data;
import java.util.Date;

@Data
public class ForbidWord {
    private Long id;
    private String word;
    private Date createTime;
}