package com.campus.idle.entity;

/**
 * 商品实体。
 * 同时兼容两套字段命名：
 *   - 后端原始：name / type / desc / tag / canBargain
 *   - 前端使用：title / category / description / tags / bargain
 * getter 做双向兜底，保证无论 JSON 里存的是哪一套，前端拿到的字段都有值。
 */
public class Goods {
    private Long id;
    private String type;
    private String imgUrl;
    private String name;
    private String price;
    private String quality;
    private Boolean canBargain;
    private String tradeWay;
    private String address;
    private String tag;
    private String desc;
    private Integer status;
    private Integer auditStatus;

    /* ---------- 前端展示所需扩展字段 ---------- */
    private String title;
    private String category;
    private String publishType;   // 出售 / 租借 / 以物换物
    private String sellerName;
    private Long sellerId;
    private String createTime;
    private String publishUser;   // 审核页展示的发布学生
    private String description;
    private String tags;
    private String bargain;       // 可以小刀 / 不议价
    private String reason;        // 审核驳回理由
    private String auditUser;     // 审核人
    private String auditTime;     // 审核时间

    public Goods(){}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getImgUrl() { return imgUrl; }
    public void setImgUrl(String imgUrl) { this.imgUrl = imgUrl; }

    public String getPrice() { return price; }
    public void setPrice(String price) { this.price = price; }

    public String getQuality() { return quality; }
    public void setQuality(String quality) { this.quality = quality; }

    public String getTradeWay() { return tradeWay; }
    public void setTradeWay(String tradeWay) { this.tradeWay = tradeWay; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Integer getStatus() { return status; }
    public void setStatus(Integer status) { this.status = status; }

    public Integer getAuditStatus() { return auditStatus; }
    public void setAuditStatus(Integer auditStatus) { this.auditStatus = auditStatus; }

    /* ---------- 双向兼容 getter / setter ---------- */
    public String getType() { return type != null ? type : category; }
    public void setType(String type) { this.type = type; }

    public String getCategory() { return category != null ? category : type; }
    public void setCategory(String category) { this.category = category; }

    public String getName() { return name != null ? name : title; }
    public void setName(String name) { this.name = name; }

    public String getTitle() { return title != null ? title : name; }
    public void setTitle(String title) { this.title = title; }

    public String getTag() { return tag != null ? tag : tags; }
    public void setTag(String tag) { this.tag = tag; }

    public String getTags() { return tags != null ? tags : tag; }
    public void setTags(String tags) { this.tags = tags; }

    public String getDesc() { return desc != null ? desc : description; }
    public void setDesc(String desc) { this.desc = desc; }

    public String getDescription() { return description != null ? description : desc; }
    public void setDescription(String description) { this.description = description; }

    public Boolean getCanBargain() {
        if (canBargain != null) return canBargain;
        if (bargain == null) return null;
        return "可以小刀".equals(bargain);
    }
    public void setCanBargain(Boolean canBargain) { this.canBargain = canBargain; }

    public String getBargain() {
        if (bargain != null) return bargain;
        if (canBargain == null) return null;
        return canBargain ? "可以小刀" : "不议价";
    }
    public void setBargain(String bargain) {
        this.bargain = bargain;
        if ("可以小刀".equals(bargain)) this.canBargain = true;
        else if ("不议价".equals(bargain)) this.canBargain = false;
    }

    public String getPublishType() { return publishType; }
    public void setPublishType(String publishType) { this.publishType = publishType; }

    public String getSellerName() { return sellerName; }
    public void setSellerName(String sellerName) { this.sellerName = sellerName; }

    public Long getSellerId() { return sellerId; }
    public void setSellerId(Long sellerId) { this.sellerId = sellerId; }

    public String getCreateTime() { return createTime; }
    public void setCreateTime(String createTime) { this.createTime = createTime; }

    public String getPublishUser() { return publishUser; }
    public void setPublishUser(String publishUser) { this.publishUser = publishUser; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getAuditUser() { return auditUser; }
    public void setAuditUser(String auditUser) { this.auditUser = auditUser; }

    public String getAuditTime() { return auditTime; }
    public void setAuditTime(String auditTime) { this.auditTime = auditTime; }
}
