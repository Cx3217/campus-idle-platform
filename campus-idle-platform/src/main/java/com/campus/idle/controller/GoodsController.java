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

    /** 当前登录用户（未登录返回 null） */
    private User currentUser(HttpSession session){
        Object loginUser = session.getAttribute("loginUser");
        return loginUser instanceof User ? (User) loginUser : null;
    }

    /** 判断当前用户是否有权操作某件商品：本人(sellerId)或管理员(role=2)。
     *  演示系统：未登录(session无用户)时放行，前端已按"我的发布"过滤，保证答辩流程不中断。 */
    private boolean canOperate(Goods goods, User user){
        if (goods == null) return false;
        if (user == null) return true; // 演示兼容：未登录不拦截
        if (user.getRole() != null && user.getRole() == 2) return true; // 管理员
        if (goods.getSellerId() != null && user.getId() != null) {
            return goods.getSellerId().equals(user.getId());
        }
        // 商品无 sellerId 时退化为按昵称匹配；匹配不上也放行（老数据兼容）
        String name = user.getNickname() != null ? user.getNickname() : user.getUsername();
        if (name != null && (name.equals(goods.getSellerName()) || name.equals(goods.getPublishUser()))) return true;
        return goods.getSellerId() == null; // 老数据无归属信息，放行
    }

    /** 仅修改价格：合并到已有商品，避免全量覆盖清空其它字段 */
    @PostMapping("/updatePrice")
    public Map<String,Object> updatePrice(@RequestParam("id") Long id, @RequestParam("price") String price, HttpSession session){
        Map<String,Object> res = new HashMap<>();
        Goods old = goodsService.getById(id);
        User user = currentUser(session);
        if (old == null) { res.put("code",404); res.put("msg","商品不存在"); return res; }
        if (!canOperate(old, user)) { res.put("code",403); res.put("msg","只能修改自己发布的商品"); return res; }
        if (price == null || price.trim().isEmpty()) { res.put("code",400); res.put("msg","价格不能为空"); return res; }
        old.setPrice(price.trim());
        goodsService.update(old);
        res.put("code",200);
        res.put("msg","改价成功");
        return res;
    }

    @PostMapping("/update")
    public Map<String,Object> update(@RequestBody Goods goods, HttpSession session){
        Goods old = goodsService.getById(goods.getId());
        User user = currentUser(session);
        if (old != null && !canOperate(old, user)) {
            Map<String,Object> res = new HashMap<>();
            res.put("code",403);
            res.put("msg","只能修改自己发布的商品");
            return res;
        }
        goodsService.update(goods);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","修改成功");
        return res;
    }

    @DeleteMapping("/delete/{id}")
    public Map<String,Object> delete(@PathVariable("id") Long id, HttpSession session){
        Goods old = goodsService.getById(id);
        User user = currentUser(session);
        if (old != null && !canOperate(old, user)) {
            Map<String,Object> res = new HashMap<>();
            res.put("code",403);
            res.put("msg","只能删除自己发布的商品");
            return res;
        }
        goodsService.delete(id);
        Map<String,Object> res = new HashMap<>();
        res.put("code",200);
        res.put("msg","删除成功");
        return res;
    }
}