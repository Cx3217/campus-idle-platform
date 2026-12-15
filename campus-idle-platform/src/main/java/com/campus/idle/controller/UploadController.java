package com.campus.idle.controller;

import com.aliyun.oss.OSS;
import com.aliyun.oss.OSSClientBuilder;
import com.aliyun.oss.ClientBuilderConfiguration;
import com.aliyun.oss.common.auth.CredentialsProvider;
import com.aliyun.oss.common.auth.DefaultCredentialProvider;
import com.aliyun.oss.common.comm.SignVersion;
import com.aliyun.oss.model.PutObjectRequest;
import com.campus.idle.common.Result;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class UploadController {

    private static final String ENDPOINT = "oss-cn-chengdu.aliyuncs.com";
    private static final String BUCKET_NAME = "demo-image-2026";
    private static final String ACCESS_KEY_ID = "YOUR_OSS_ACCESS_KEY_ID";
    private static final String ACCESS_KEY_SECRET = "YOUR_OSS_ACCESS_KEY_SECRET";
    private static final String REGION = "cn-chengdu";

    @PostMapping("/upload")
    public Result upload(@RequestParam("file") MultipartFile file) {
        OSS ossClient = null;
        try {
            ClientBuilderConfiguration config = new ClientBuilderConfiguration();
            config.setSignatureVersion(SignVersion.V4);

            // 3.x 正确静态凭证：DefaultCredentialProvider
            CredentialsProvider credentialsProvider = new DefaultCredentialProvider(ACCESS_KEY_ID, ACCESS_KEY_SECRET);

            ossClient = OSSClientBuilder.create()
                    .endpoint(ENDPOINT)
                    .credentialsProvider(credentialsProvider)
                    .region(REGION)
                    .clientConfiguration(config)
                    .build();

            String originalName = file.getOriginalFilename();
            String suffix = originalName.substring(originalName.lastIndexOf("."));
            String fileName = UUID.randomUUID().toString().replace("-", "") + suffix;

            InputStream inputStream = file.getInputStream();
            PutObjectRequest putObjectRequest = new PutObjectRequest(BUCKET_NAME, fileName, inputStream);
            ossClient.putObject(putObjectRequest);

            String url = "https://" + BUCKET_NAME + "." + ENDPOINT + "/" + fileName;
            return Result.success(url);
        } catch (Exception e) {
            e.printStackTrace();
            return Result.error("上传失败：" + e.getMessage());
        } finally {
            if (ossClient != null) {
                ossClient.shutdown();
            }
        }
    }
}