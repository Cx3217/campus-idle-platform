package com.campus.idle.entity;

public class Demand {
    private Long id;
    private String title;
    private String content;
    private String expectPrice;
    private String publisher;
    /** 发布人用户ID：私聊定位对方、本人改价/删除鉴权用 */
    private Long publisherId;
    /* 前端表单字段：price / desc，与后端 expectPrice / content 兼容 */
    private String price;
    private String desc;

    public Demand(){}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getContent() { return content != null ? content : desc; }
    public void setContent(String content) { this.content = content; }
    public String getExpectPrice() { return expectPrice != null ? expectPrice : price; }
    public void setExpectPrice(String expectPrice) { this.expectPrice = expectPrice; }
    public String getPublisher() { return publisher; }
    public void setPublisher(String publisher) { this.publisher = publisher; }
    public Long getPublisherId() { return publisherId; }
    public void setPublisherId(Long publisherId) { this.publisherId = publisherId; }
    public String getPrice() { return price != null ? price : expectPrice; }
    public void setPrice(String price) { this.price = price; }
    public String getDesc() { return desc != null ? desc : content; }
    public void setDesc(String desc) { this.desc = desc; }
}