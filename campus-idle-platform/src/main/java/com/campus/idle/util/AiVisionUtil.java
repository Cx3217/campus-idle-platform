package com.campus.idle.util;

import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversation;
import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversationParam;
import com.alibaba.dashscope.aigc.multimodalconversation.MultiModalConversationResult;
import com.alibaba.dashscope.common.MultiModalMessage;
import com.alibaba.dashscope.common.Role;
import com.alibaba.dashscope.exception.ApiException;
import com.alibaba.dashscope.exception.NoApiKeyException;
import com.alibaba.dashscope.exception.UploadFileException;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
public class AiVisionUtil {

    private final String apiKey = "你的dashscope-api-key";

    public String recognizeImage(String imgUrl) throws NoApiKeyException, ApiException, UploadFileException {
        MultiModalConversation conv = new MultiModalConversation();
        MultiModalConversationParam param = MultiModalConversationParam.builder()
                .apiKey(apiKey)
                .model("qwen-vl-plus-latest")
                .messages(Arrays.asList(buildUserMsg(imgUrl)))
                .build();
        MultiModalConversationResult result = conv.call(param);
        Object contentObj = result.getOutput().getChoices().get(0).getMessage().getContent();
        return contentObj.toString();
    }

    private MultiModalMessage buildUserMsg(String imgUrl) {
        Map<String, Object> imageMap = new HashMap<>();
        imageMap.put("image", imgUrl);

        String prompt = "你是校园闲置物品识别助手，识别这张闲置物品图片，严格只返回json，不要任何解释、不要markdown。" +
                "字段：name：物品名称，简短；price：合理估价（数字字符串，如\"45\"，不确定填\"\"）；" +
                "quality：成色，只能是【全新、95新、9成新、8成新、7成新及以下】其中一个；" +
                "tags：逗号分隔标签，例如\"教材,笔记本\"";

        Map<String, Object> textMap = new HashMap<>();
        textMap.put("text", prompt);

        List<Map<String, Object>> contentList = new ArrayList<>();
        contentList.add(imageMap);
        contentList.add(textMap);

        return MultiModalMessage.builder()
                .role(Role.USER.getValue())
                .content(contentList)
                .build();
    }
}