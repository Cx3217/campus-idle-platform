package com.campus.idle.controller;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import javax.servlet.http.HttpServletRequest;
import java.io.File;
import java.util.UUID;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/upload")
public class FileUploadController {

    // 保存到项目外的静态资源目录
    @PostMapping("/image")
    public Map<String,Object> uploadImage(@RequestParam("file") MultipartFile file, HttpServletRequest request){
        Map<String,Object> result = new HashMap<>();
        if(file.isEmpty()){
            result.put("code",400);
            result.put("msg","文件为空");
            return result;
        }
        // 获取项目运行绝对路径，static/upload文件夹
        String basePath = request.getServletContext().getRealPath("/static/upload/");
        File uploadDir = new File(basePath);
        if(!uploadDir.exists()){
            uploadDir.mkdirs();
        }
        // 防止重名：uuid + 原后缀
        String originalName = file.getOriginalFilename();
        String suffix = originalName.substring(originalName.lastIndexOf("."));
        String fileName = UUID.randomUUID() + suffix;
        try{
            file.transferTo(new File(basePath + fileName));
            // 返回可以访问的网络地址
            String url = request.getScheme()+"://"+request.getServerName()+":"+request.getServerPort()+"/static/upload/"+fileName;
            result.put("code",200);
            result.put("url",url);
            result.put("msg","上传成功");
        }catch (Exception e){
            e.printStackTrace();
            result.put("code",500);
            result.put("msg","上传失败");
        }
        return result;
    }
}