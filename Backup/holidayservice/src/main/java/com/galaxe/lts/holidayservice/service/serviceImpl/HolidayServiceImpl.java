package com.galaxe.lts.holidayservice.service.serviceImpl;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.holidayservice.HolidayserviceApplication;
import com.galaxe.lts.holidayservice.common.utils.Constants;
import com.galaxe.lts.holidayservice.domain.HolidayLocationVO;
import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;
import com.galaxe.lts.holidayservice.entity.HolidayLocation;
import com.galaxe.lts.holidayservice.repository.HolidayLocationRepository;
import com.galaxe.lts.holidayservice.repository.HolidayRepository;
import com.galaxe.lts.holidayservice.responseModal.LocationDto;
import com.galaxe.lts.holidayservice.responseModal.UserProfileDto;
import com.galaxe.lts.holidayservice.responseModal.UserResponseDto;
import com.galaxe.lts.holidayservice.service.HolidayService;
import com.galaxe.lts.holidayservice.utils.mapper.CommonMapper;

import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@Service
public class HolidayServiceImpl implements HolidayService {

	private final static Logger LOGGER = LoggerFactory.getLogger(HolidayserviceApplication.class);

	@Autowired
	private WebClient.Builder webClientBuilder;

	@Autowired
	HolidayRepository holidayRepository;

	@Autowired
	HolidayLocationRepository holidayLocationRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<HolidayVO> createHoliday(HolidayVO holidayVO, String empCode) {
		LOGGER.info("HolidayServiceImpl : createHoliday Start");

		Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponseDto.class);

		return userResponseMono.flatMap(user -> {
			if (user != null && user.getData() != null) {
				UserProfileDto userProfile = user.getData();
				return holidayRepository.findByHolidayDate(holidayVO.getHolidayDate()).hasElement()
						.flatMap(holidayExists -> {
							if (holidayExists) {
								holidayVO.setMessage("Holiday already exists");
								return Mono.just(holidayVO);
							} else {
								Holiday holiday = commonMapper.mapFromHolidayVO(holidayVO);
								holiday.setEnabled(true);
								holiday.setOptional(false);
								holiday.setCreatedBy(userProfile.getId());
								holiday.setCreatedDate(LocalDateTime.now());
								holiday.setUpdatedBy(userProfile.getId());
								holiday.setUpdatedDate(LocalDateTime.now());

								return saveHolidayWithLocations(holiday, holidayVO.getHolidayLocation(),
										userProfile.getId()).map(savedHoliday -> {
											HolidayVO finalHolidayVO = commonMapper.mapFromHolidayBO(savedHoliday);
											finalHolidayVO.setMessage("Holiday created successfully");
											return finalHolidayVO;
										}

						);
							}
						});
			} else {
				holidayVO.setMessage("User doesn't exist");
				return Mono.just(holidayVO);
			}
		}).switchIfEmpty(Mono.defer(() -> {
			holidayVO.setMessage("Holiday doesn't exist");
			return Mono.just(holidayVO);
		})).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: createHoliday() Completed");
		});
	}

	private Mono<Holiday> saveHolidayWithLocations(Holiday holiday, Flux<LocationDto> locationList, Integer userId) {
		LOGGER.info("HolidayServiceImpl : saveHolidayWithLocations Start");

		return holidayRepository.save(holiday).flatMap(savedHoliday -> {
			return locationList.flatMap(locationVO -> {
				HolidayLocation holidayLocation = new HolidayLocation();
				holidayLocation.setHolidayId(holiday.getId());
				holidayLocation.setLocationId(locationVO.getId());
				return holidayLocationRepository.save(holidayLocation);
			}).collectList().map(savedLocation -> savedHoliday);
		}).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: saveHolidayWithLocations() Completed");
		});
	}

	@Override
	public Mono<HolidayVO> createOptionalHoliday(List<HolidayVO> holidayVOs, String empCode) {
		LOGGER.info("HolidayServiceImpl: createOptionalHoliday Start");

		Mono<UserResponseDto> userResponseMonoDto = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponseDto.class);

		return userResponseMonoDto.flatMap(user -> {
			if (user != null && user.getData() != null) {
				UserProfileDto userProfile = user.getData();

				return Flux.fromIterable(holidayVOs).flatMap(holidayVO -> {
					return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday -> {
						existingHoliday.setOptional(true);

						return holidayRepository.findAll().collectList().flatMap(holidays -> {
							int latestOptionalGroup = holidays.stream().filter(Holiday::isOptional)
									.mapToInt(Holiday::getOptionalGroup).max().orElse(0);

							existingHoliday.setOptionalGroup(latestOptionalGroup + 1);
							existingHoliday.setUpdatedBy(userProfile.getId());
							existingHoliday.setUpdatedDate(LocalDateTime.now());

							return holidayRepository.save(existingHoliday).thenReturn(holidayVO);
						});
					});
				}).next().doOnTerminate(() -> LOGGER.info("Optional holiday creation completed."));
			} else {
				HolidayVO holidayVO = new HolidayVO();
				holidayVO.setMessage("User doesn't exist");
				return Mono.just(holidayVO);
			}
		}).switchIfEmpty(Mono.defer(() -> {
			HolidayVO holidayVO = new HolidayVO();
			holidayVO.setMessage("User doesn't exist");
			return Mono.just(holidayVO);
		}));
	}

	@Override
	public Mono<HolidayVO> updateHoliday(HolidayVO holidayVO, String empCode) {
		LOGGER.info("HolidayServiceImpl: updateHoliday Start");

		Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponseDto.class);

		return userResponseMono.flatMap(user -> {
			if (user != null && user.getData() != null) {
				UserProfileDto userProfile = user.getData();
				return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday -> {
					return holidayRepository.findByHolidayDate(holidayVO.getHolidayDate())
							.filter(existing -> !existing.getId().equals(holidayVO.getId())).hasElement()
							.flatMap(exists -> {
								if (exists) {
									holidayVO.setMessage("Holiday with the same date already exists");
									return Mono.just(holidayVO);
								} else {
									existingHoliday.setHolidayDate(holidayVO.getHolidayDate());
									existingHoliday.setHolidayDay(holidayVO.getHolidayDay());
									existingHoliday.setHolidayName(holidayVO.getHolidayName());
									existingHoliday.setUpdatedBy(userProfile.getId());
									existingHoliday.setUpdatedDate(LocalDateTime.now());

									return deleteLocationForHoliday(existingHoliday.getId())
											.then(saveLocationForHoliday(existingHoliday,
													holidayVO.getHolidayLocation(), userProfile.getId()))
											.then(holidayRepository.save(existingHoliday)).map(updatedHoliday -> {
												HolidayVO finalHolidayVO = commonMapper
														.mapFromHolidayBO(updatedHoliday);
												finalHolidayVO.setMessage("Holiday updated successfully");
												return finalHolidayVO;
											});
								}
							});
				}).switchIfEmpty(Mono.defer(() -> {
					holidayVO.setMessage("Holiday doesn't exist");
					return Mono.just(holidayVO);
				}));
			} else {
				holidayVO.setMessage("User doesn't exist");
				return Mono.just(holidayVO);
			}
		}).switchIfEmpty(Mono.defer(() -> {
			holidayVO.setMessage("User doesn't exist");
			return Mono.just(holidayVO);
		})).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: createHoliday() Completed");
		});
	}

	private Mono<Holiday> saveLocationForHoliday(Holiday holiday, Flux<LocationDto> locationList, Integer userId) {
		LOGGER.info("HolidayServiceImpl : saveLocationForHoliday Start");

		return locationList.flatMap(locationVO -> {
			HolidayLocation holidayLocation = new HolidayLocation();
			holidayLocation.setHolidayId(holiday.getId());
			holidayLocation.setLocationId(locationVO.getId());
			return holidayLocationRepository.save(holidayLocation);
		}).then(Mono.just(holiday)).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: saveLocationForHoliday() Completed");
		});
	}

	private Mono<Void> deleteLocationForHoliday(Integer holidayId) {
		LOGGER.info("HolidayServiceImpl : deleteLocationForHoliday Start");

		return holidayLocationRepository.deleteByHolidayId(holidayId).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: deleteLocationForHoliday() Completed");
		});
	}

	@Override
	public Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO, String empCode) {
		LOGGER.info("HolidayServiceImpl : deleteHoliday Start");

		Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponseDto.class);

		return userResponseMono.flatMap(user -> {
			if (user != null && user.getData() != null) {
				UserProfileDto userProfile = user.getData();
				return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday -> {
					existingHoliday.setUpdatedBy(userProfile.getId());
					existingHoliday.setUpdatedDate(LocalDateTime.now());
					existingHoliday.setEnabled(false);
					return holidayRepository.save(existingHoliday).map(savedHoliday -> {
						HolidayVO newHolidayVO = commonMapper.mapFromHolidayBO(existingHoliday);
						newHolidayVO.setMessage("Holiday disabled successfully");
						return newHolidayVO;
					});
				}).switchIfEmpty(Mono.defer(() -> {
					holidayVO.setMessage("Holiday doesn't exist");
					return Mono.just(holidayVO);
				}));
			} else {
				holidayVO.setMessage("User doesn't exist");
				return Mono.just(holidayVO);
			}
		}).switchIfEmpty(Mono.defer(() -> {
			holidayVO.setMessage("Holiday doesn't exist");
			return Mono.just(holidayVO);
		})).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: deleteHoliday() Completed");
		});

	}

	@Override
	public Flux<HolidayVO> getAllHoliday() {
		LOGGER.info("HolidayServiceImpl: getAllHoliday() Started");

		return holidayRepository.findAll().filter(holiday -> holiday.isEnabled())
				.sort(Comparator.comparing(Holiday::getId)).flatMap(holiday -> {
					HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
					return Mono.just(holidayVO);
				}).doOnTerminate(() -> {
					LOGGER.info("HolidayServiceImpl: getAllHoliday() Completed");
				});

	}

	@Override
	public Flux<HolidayLocationVO> getAllHolidayForUser(String empCode) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public Flux<HolidayVO> getAllOptionalHolidayForUser() {
		LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Started");

		return holidayRepository.findByIsOptional(true).filter(Holiday::isEnabled)
				.sort(Comparator.comparing(Holiday::getId)).flatMap(holiday -> {
					HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
					return Mono.just(holidayVO);
				}).doOnTerminate(() -> {
					LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Completed");
				});
	}

//	@Override
//	public Flux<HolidayLocationVO> selectOptionalHolidayForUser(List<HolidayVO> holidayVOs, String empCode) {
//		Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
//				.bodyToMono(UserResponseDto.class);
//		return Flux.fromIterable(holidayVOs).flatMap(holidayVO
//		return userResponseMono.flatMap(user -> {
//			if (user != null && user.getData() != null) {
//				UserProfileDto userProfile = user.getData();
//				
//			} else {
//				holidayVO.setMessage("User doesn't exist");
//				return Mono.just(holidayVO);
//			}
//		}).switchIfEmpty(Mono.defer(() -> {
//			holidayVO.setMessage("user doesn't exist");
//			return Mono.just(holidayVO);
//		})).doOnTerminate(() -> {
//			LOGGER.info("HolidayServiceImpl: deleteHoliday() Completed");
//		});
//	}

}
