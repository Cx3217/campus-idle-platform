package com.campus.idle.service;

import com.campus.idle.entity.Demand;
import java.util.List;

public interface DemandService {
    List<Demand> list();
    void add(Demand demand);
    void update(Demand demand);
    Demand getById(Long id);
    void delete(Long id);
}