package com.campus.idle.entity;

import lombok.Data;
import java.util.Date;

@Data
public class Collect {
    private Long id;
    private Long userId;
    private Long goodsId;
    private Date createTime;
}