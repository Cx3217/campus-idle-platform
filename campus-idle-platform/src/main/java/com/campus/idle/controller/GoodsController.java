package com.campus.idle.controller;

import com.campus.idle.entity.Goods;
import com.campus.idle.entity.User;
import com.campus.idle.service.GoodsService;
import com.campus.idle.service.UserService;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import javax.servlet.http.HttpSession;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/goods")
@CrossOrigin
public class GoodsController {
    @Resource
    private GoodsService goodsService;
    @Resource
    private UserService userService;

    @GetMapping("/list")
    public Map<String,Object> list(){
        List<Goods> list = goodsService.list();
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("data",list);
        return res;
    }

    @PostMapping("/add")
    public Map<String,Object> add(@RequestBody Goods goods, HttpSession session){
        // 新发布的商品一律进入待审核队列（0=待审核，1=已通过，2=已驳回）
        goods.setAuditStatus(0);
        goods.setStatus(1); // 在售
        // 补充审核页展示所需字段
        if (goods.getCreateTime() == null || goods.getCreateTime().isEmpty()) {
            goods.setCreateTime(new SimpleDateFormat("yyyy-MM-dd HH:mm").format(new Date()));
        }
        Object loginUser = session.getAttribute("loginUser");
        User user = loginUser instanceof User ? (User) loginUser : null;
        if (user != null) {
            goods.setSellerId(user.getId());
            String displayName = user.getNickname() != null ? user.getNickname() : user.getUsername();
            goods.setSellerName(displayName);
            goods.setPublishUser(displayName);
        } else if (goods.getPublishUser() == null) {
            goods.setPublishUser("匿名同学");
        }
        goodsService.save(goods);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","发布成功，已提交审核，审核通过后上架");
        return res;
    }

    @PostMapping("/update")
    public Map<String,Object> update(@RequestBody Goods goods){
        goodsService.update(goods);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","修改成功");
        return res;
    }

    @DeleteMapping("/delete/{id}")
    public Map<String,Object> delete(@PathVariable Long id){
        goodsService.delete(id);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","删除成功");
        return res;
    }
}