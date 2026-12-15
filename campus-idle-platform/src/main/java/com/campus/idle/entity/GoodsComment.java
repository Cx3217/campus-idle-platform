package com.campus.idle.entity;

import lombok.Data;
import java.util.Date;

@Data
public class GoodsComment {
    private Long id;
    private Long goodsId;
    private Long userId;
    private String content;
    private Date createTime;

    /* 前端留言展示字段 */
    private String userName;
}
