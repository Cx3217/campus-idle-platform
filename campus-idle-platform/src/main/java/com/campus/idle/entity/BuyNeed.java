package com.campus.idle.entity;

public class BuyNeed {
    private Long id;
    private String title;
    private String goodsName;
    private String budget;
    private String hopeQuality;
    private String remark;
    private String hopeTradeWay;
    private String hopeAddress;
    private String contact;
    private String publisher;
    private Integer auditStatus;
    private Integer status;

    public BuyNeed(){}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getGoodsName() { return goodsName; }
    public void setGoodsName(String goodsName) { this.goodsName = goodsName; }
    public String getBudget() { return budget; }
    public void setBudget(String budget) { this.budget = budget; }
    public String getHopeQuality() { return hopeQuality; }
    public void setHopeQuality(String hopeQuality) { this.hopeQuality = hopeQuality; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
    public String getHopeTradeWay() { return hopeTradeWay; }
    public void setHopeTradeWay(String hopeTradeWay) { this.hopeTradeWay = hopeTradeWay; }
    public String getHopeAddress() { return hopeAddress; }
    public void setHopeAddress(String hopeAddress) { this.hopeAddress = hopeAddress; }
    public String getContact() { return contact; }
    public void setContact(String contact) { this.contact = contact; }
    public String getPublisher() { return publisher; }
    public void setPublisher(String publisher) { this.publisher = publisher; }
    public Integer getAuditStatus() { return auditStatus; }
    public void setAuditStatus(Integer auditStatus) { this.auditStatus = auditStatus; }
    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }
}