package com.campus;

import com.campus.config.OssProperties;
import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(OssProperties.class)
@MapperScan("com.campus.idle.mapper")
public class CampusIdlePlatformApplication {

    public static void main(String[] args) {
        SpringApplication.run(CampusIdlePlatformApplication.class, args);
    }

}