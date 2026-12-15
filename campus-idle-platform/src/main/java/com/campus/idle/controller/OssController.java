package com.campus.controller;

import com.campus.util.OssUtil;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;

@RestController
@RequestMapping("/api/oss")
public class OssController {

    @Resource
    private OssUtil ossUtil;

    @PostMapping("/upload")
    public String upload(@RequestParam("file") MultipartFile file) {
        try {
            String url = ossUtil.upload(file);
            return "success:" + url;
        } catch (Exception e) {
            e.printStackTrace();
            return "fail:" + e.getMessage();
        }
    }
}