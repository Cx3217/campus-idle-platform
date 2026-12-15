package com.campus.idle.service;

import com.campus.idle.entity.ForbidWord;
import java.util.List;

public interface ForbidWordService {
    List<ForbidWord> list();
    void add(ForbidWord forbidWord);
    void delete(Long id);
}