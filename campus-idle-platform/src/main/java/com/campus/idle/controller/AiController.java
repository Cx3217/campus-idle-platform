package com.campus.idle.controller;

import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversation;
import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversationParam;
import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversationResult;
import com.alibaba.dashscope.common.MultiModalMessage;
import com.alibaba.dashscope.common.Role;
import com.campus.idle.common.Result;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    @Value("${dashscope.api-key}")
    private String dashscopeApiKey;

    @PostMapping("/recognize")
    public Result<String> recognize(@RequestBody Map<String,String> body){
        String imgUrl = body.get("imgUrl");
        MultiModalConversation conversation = new MultiModalConversation();

        List<Map<String, Object>> contentList = new ArrayList<>();
        contentList.add(Collections.singletonMap("image", imgUrl));
        String prompt = "你是校园闲置物品识别助手，识别这张图片里的闲置物品，严格按照json格式返回，不要多余文字：{\"goodsName\":\"物品名称\",\"suggestPrice\":\"预估价格\",\"quality\":\"成色\",\"description\":\"物品描述\",\"tags\":\"标签，逗号分隔\"}";
        contentList.add(Collections.singletonMap("text", prompt));

        MultiModalMessage userMsg = MultiModalMessage.builder()
                .role(Role.USER.getValue())
                .content(contentList)
                .build();

        List<MultiModalMessage> msgList = new ArrayList<>();
        msgList.add(userMsg);

        MultiModalConversationParam param = MultiModalConversationParam.builder()
                .apiKey(dashscopeApiKey)
                .model("qwen3-vl-plus")
                .messages(msgList)
                .build();

        try {
            MultiModalConversationResult result = conversation.call(param);
            String content = result.getOutput().getChoices().get(0).getMessage().getContent().toString();
            return Result.success(content);
        }catch (Exception e){
            e.printStackTrace();
            return Result.error("AI识别失败："+e.getMessage());
        }
    }
}