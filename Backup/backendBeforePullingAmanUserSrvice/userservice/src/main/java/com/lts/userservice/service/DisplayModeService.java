package com.lts.userservice.service;

import com.lts.userservice.modal.DisplayModeVO;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

public interface DisplayModeService {

	Mono<DisplayModeVO> updateDisplayMode(DisplayModeVO displayModeVO, String username);

    Mono<DisplayModeVO> getDisplayMode(String username);

//    Mono<DisplayModeVO> createDisplayMode(DisplayModeVO displayModeVO, String empCode);
}