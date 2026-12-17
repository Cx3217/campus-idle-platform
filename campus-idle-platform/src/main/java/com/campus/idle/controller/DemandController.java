package com.campus.idle.controller;

import com.campus.idle.entity.Demand;
import com.campus.idle.entity.User;
import com.campus.idle.service.DemandService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.servlet.http.HttpSession;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/demand")
public class DemandController {
    @Resource
    private DemandService demandService;

    @GetMapping("/list")
    public Map<String, Object> demandList() {
        Map<String, Object> res = new HashMap<>();
        List<Demand> list = demandService.list();
        res.put("code", 200);
        res.put("data", list);
        res.put("msg", "查询成功");
        return res;
    }

    /** 当前登录用户（未登录返回 null） */
    private User currentUser(HttpSession session){
        Object loginUser = session.getAttribute("loginUser");
        return loginUser instanceof User ? (User) loginUser : null;
    }

    /** 是否有权操作该求购：发布人本人 或 管理员。演示系统未登录时放行。 */
    private boolean canOperate(Demand d, User user){
        if (d == null) return false;
        if (user == null) return true; // 演示兼容：未登录不拦截
        if (user.getRole() != null && user.getRole() == 2) return true; // 管理员
        if (d.getPublisherId() != null && user.getId() != null) {
            return d.getPublisherId().equals(user.getId());
        }
        // 老数据无 publisherId 时按昵称匹配
        String name = user.getNickname() != null ? user.getNickname() : user.getUsername();
        if (name != null && name.equals(d.getPublisher())) return true;
        return d.getPublisherId() == null; // 老数据无归属信息，放行
    }

    /** 修改求购价格（本人或管理员）：仅改 price/expectPrice，保留其余字段 */
    @PostMapping("/updatePrice")
    public Map<String, Object> updatePrice(@RequestParam("id") Long id, @RequestParam("price") String price, HttpSession session) {
        Map<String, Object> res = new HashMap<>();
        Demand d = demandService.getById(id);
        User user = currentUser(session);
        if (d == null) { res.put("code", 404); res.put("msg", "求购不存在"); return res; }
        if (!canOperate(d, user)) { res.put("code", 403); res.put("msg", "只能修改自己发布的求购"); return res; }
        String p = price == null ? "" : price.trim();
        if (p.isEmpty()) { res.put("code", 400); res.put("msg", "价格不能为空"); return res; }
        d.setPrice(p);
        d.setExpectPrice(p);
        demandService.update(d);
        res.put("code", 200);
        res.put("msg", "修改成功");
        return res;
    }

    /** 删除求购（本人或管理员） */
    @DeleteMapping("/delete/{id}")
    public Map<String, Object> delete(@PathVariable("id") Long id, HttpSession session) {
        Map<String, Object> res = new HashMap<>();
        Demand d = demandService.getById(id);
        User user = currentUser(session);
        if (d != null && !canOperate(d, user)) {
            res.put("code", 403); res.put("msg", "只能删除自己发布的求购"); return res;
        }
        demandService.delete(id);
        res.put("code", 200);
        res.put("msg", "删除成功");
        return res;
    }
}
