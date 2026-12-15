package com.campus.idle.util;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONWriter;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class JsonFileUtil {
    private static final String BASE_PATH = "data/";
    // ID 生成器：不再写死起始值。启动时扫描 data/ 下所有 json 文件，
    // 取所有记录 id 的最大值 +1 作为起点，避免后端重启后新记录与已有记录 id 重复
    // （曾因每次重启都从 100000 开始，导致两个商品同为 100000，审核只改到第一个）
    private AtomicInteger idCounter = new AtomicInteger(initIdCounter());

    /** 扫描所有数据文件，返回当前最大 id + 1（下限 100000） */
    private static int initIdCounter() {
        java.util.concurrent.atomic.AtomicLong max = new java.util.concurrent.atomic.AtomicLong(99999L);
        try {
            java.io.File dir = new java.io.File(BASE_PATH);
            java.io.File[] files = dir.listFiles((d, name) -> name.toLowerCase().endsWith(".json"));
            if (files != null) {
                for (java.io.File f : files) {
                    try {
                        byte[] bytes = Files.readAllBytes(f.toPath());
                        Object obj = JSON.parse(bytes);
                        collectMaxId(obj, id -> max.accumulateAndGet(id, Math::max));
                    } catch (Exception ignore) {
                        // 单个文件读取失败不影响整体
                    }
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return (int) Math.min(max.get() + 1, Integer.MAX_VALUE);
    }

    /** 递归收集对象/数组中的最大 id */
    private static void collectMaxId(Object obj, java.util.function.LongConsumer sink) {
        if (obj instanceof List) {
            for (Object item : (List<?>) obj) collectMaxId(item, sink);
        } else if (obj instanceof java.util.Map) {
            java.util.Map<?, ?> map = (java.util.Map<?, ?>) obj;
            Object id = map.get("id");
            if (id instanceof Number) sink.accept(((Number) id).longValue());
            else if (id instanceof String) {
                try { sink.accept(Long.parseLong((String) id)); } catch (Exception ignore) {}
            }
        }
    }

    static {
        try {
            Files.createDirectories(Paths.get(BASE_PATH));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    // 读取单个对象
    public <T> T readFile(String fileName, Class<T> clazz) {
        Path path = Paths.get(BASE_PATH + fileName);
        if (!Files.exists(path)) {
            return null;
        }
        try {
            byte[] bytes = Files.readAllBytes(path);
            return JSON.parseObject(bytes, clazz);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    // 读取List集合
    public <T> List<T> readFile(String fileName, Class<T> clazz, boolean isList) {
        Path path = Paths.get(BASE_PATH + fileName);
        if (!Files.exists(path)) {
            return null;
        }
        try {
            byte[] bytes = Files.readAllBytes(path);
            return JSON.parseArray(bytes, clazz);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    // 写入文件
    public <T> void writeFile(String fileName, T data) {
        Path path = Paths.get(BASE_PATH + fileName);
        String jsonStr = JSON.toJSONString(data, JSONWriter.Feature.PrettyFormat);
        try {
            Files.write(path, jsonStr.getBytes(StandardCharsets.UTF_8));
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    // 获取下一个自增id
    // 原实现每次服务启动都从 1 开始，导致新增记录与已有数据 id 冲突。
    // 改为从 100000 起的递增序列，避开既有演示数据的 id 区间。
    public Integer nextId() {
        return idCounter.getAndIncrement();
    }
}