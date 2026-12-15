package com.campus.idle.entity;

import lombok.Data;
import java.util.Date;

@Data
public class DealRecord {
    private Long id;
    private Long goodsId;
    private Long sellerId;
    private Long buyerId;
    private String tradeAddress;
    private String remark;
    private Date createTime;

    /* 前端订单页展示字段（由 Controller 组装填充） */
    private String orderNo;
    private String goodsName;
    private String price;
    private String buyerName;
    private String sellerName;
    private String status;
}
