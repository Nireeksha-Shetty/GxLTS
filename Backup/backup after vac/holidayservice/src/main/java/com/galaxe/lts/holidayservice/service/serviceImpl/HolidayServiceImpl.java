package com.galaxe.lts.holidayservice.service.serviceImpl;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.codec.multipart.FilePart;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;

import com.galaxe.lts.holidayservice.HolidayserviceApplication;
import com.galaxe.lts.holidayservice.common.utils.Constants;
import com.galaxe.lts.holidayservice.domain.AdminHolidayVO;
import com.galaxe.lts.holidayservice.domain.HolidayVO;
import com.galaxe.lts.holidayservice.domain.UserHolidayVO;
import com.galaxe.lts.holidayservice.entity.Holiday;
import com.galaxe.lts.holidayservice.entity.HolidayLocation;
import com.galaxe.lts.holidayservice.entity.OptionalHoliday;
import com.galaxe.lts.holidayservice.helper.Helper;
import com.galaxe.lts.holidayservice.repository.HolidayLocationRepository;
import com.galaxe.lts.holidayservice.repository.HolidayRepository;
import com.galaxe.lts.holidayservice.repository.OptionalHolidayRepository;
import com.galaxe.lts.holidayservice.responseModal.CityDto;
import com.galaxe.lts.holidayservice.responseModal.CityResponse;
import com.galaxe.lts.holidayservice.responseModal.LocationDto;
import com.galaxe.lts.holidayservice.responseModal.SystemConfigDto;
import com.galaxe.lts.holidayservice.responseModal.SystemConfigResponse;
import com.galaxe.lts.holidayservice.responseModal.UserProfileDto;
import com.galaxe.lts.holidayservice.responseModal.UserResponse;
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
	OptionalHolidayRepository optionalHolidayRepository;

	@Autowired
	CommonMapper commonMapper;

	@Override
	public Mono<HolidayVO> createHoliday(HolidayVO holidayVO, String empCode) {
		LOGGER.info("HolidayServiceImpl: createHoliday Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		Mono<SystemConfigResponse> systemConfigResponseMono = webClientBuilder.build().get()
				.uri(Constants.SYSTEM_CONFIG_SERVICE_URL
						+ "/common/get-system-config-by-moduleName-constantName/HOLIDAY/MANDATORY_HOLIDAY_DAY_LIMIT")
				.retrieve().bodyToMono(SystemConfigResponse.class);

		return Mono.zip(userResponseMono, systemConfigResponseMono).flatMap(tuple -> {
			UserResponse user = tuple.getT1();
			SystemConfigResponse systemConfigResponse = tuple.getT2();

			if (user == null || user.getData() == null) {
				holidayVO.setMessage("User doesn't exist");
				return Mono.just(holidayVO);
			}

			UserProfileDto userProfile = user.getData();

			if (systemConfigResponse == null || systemConfigResponse.getData() == null) {
				holidayVO.setMessage("System config doesn't exist");
				return Mono.just(holidayVO);
			}

			SystemConfigDto systemConfig = systemConfigResponse.getData();

			if (systemConfig.getConstantValue() == null) {
				holidayVO.setMessage("System config constant doesn't exist");
				return Mono.just(holidayVO);
			}

			return holidayVO.getHolidayLocation()
					.flatMap(location -> holidayLocationRepository.findByLocationId(location.getId())
							.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
							.collectList().map(holidays -> {
								long count = (long) holidays.stream()
										.filter(holiday -> !holiday.isOptional()
												&& isSameYear(holiday.getHolidayDate(), holidayVO.getHolidayDate())&&
			                                    holiday.isEnabled())
										.count();
								LocationDto locationDto = new LocationDto();
								locationDto.setId(location.getId());
								locationDto.setCount(count);
								return locationDto;
							}))
					.flatMap(location -> {
						long count = location.getCount();
						if (count >= systemConfig.getConstantValue()
								&& "Mandatory".equals(holidayVO.getHolidayType())) {
							return webClientBuilder.build().get()
									.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/" + location.getId())
									.retrieve().bodyToMono(CityResponse.class).flatMap(response -> {
										if (response.getData() != null) {
											return Mono.just(response.getData().getCityName());
										} else {
											return Mono.empty();
										}
									});
						} else {
							return Mono.empty();
						}
					}).collectList().flatMap(locationIds -> {
						if (!locationIds.isEmpty()) {
							String locationIdsString = String.join(", ", locationIds);
							holidayVO.setMessage("Mandatory holiday limit reached for year "
									+ holidayVO.getHolidayDate().getYear() + " for locations: " + locationIdsString);
							return Mono.just(holidayVO);
						} else {
							return holidayRepository.findByHolidayDate(holidayVO.getHolidayDate()).hasElement()
									.flatMap(holidayExists -> {
										if (holidayExists) {
											holidayVO.setMessage("Holiday already exists");
											return Mono.just(holidayVO);
										}

										Holiday holiday = commonMapper.mapFromHolidayVO(holidayVO);
										holiday.setEnabled(true);

										if ("Mandatory".equals(holidayVO.getHolidayType())) {
											holiday.setOptional(false);
										} else if ("Optional".equals(holidayVO.getHolidayType())) {
											holiday.setOptional(true);
										}

										holiday.setCreatedBy(userProfile.getId());
										holiday.setCreatedDate(LocalDateTime.now());
										holiday.setUpdatedBy(userProfile.getId());
										holiday.setUpdatedDate(LocalDateTime.now());

										return saveHolidayWithLocations(holiday, holidayVO.getHolidayLocation(),
												userProfile.getId()).map(savedHoliday -> {
													HolidayVO finalHolidayVO = commonMapper
															.mapFromHolidayBO(savedHoliday);
													finalHolidayVO.setMessage("Holiday created successfully");
													return finalHolidayVO;
												});
									});
						}
					});
		}).switchIfEmpty(Mono.defer(() -> {
			holidayVO.setMessage("User response or system config response is empty");
			return Mono.just(holidayVO);
		})).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: createHoliday() Completed");
		});
	}

	private boolean isSameYear(LocalDate date1, LocalDate date2) {
		return date1.getYear() == date2.getYear();
	}

	private Mono<Holiday> saveHolidayWithLocations(Holiday holiday, Flux<CityDto> locationList, Integer userId) {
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
	public Flux<AdminHolidayVO> getAllHoliday() {
		LOGGER.info("HolidayServiceImpl: getAllHoliday() Started");

		return holidayRepository.findAll().filter(Holiday::isEnabled)
				.filter(holiday -> holiday.getHolidayDate().getYear() == Year.now().getValue())
				.flatMap(holiday -> holidayLocationRepository.findByHolidayId(holiday.getId())
						.flatMap(location -> webClientBuilder.build().get()
								.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/"
										+ location.getLocationId())
								.retrieve().bodyToMono(CityResponse.class).flatMapMany(response -> {
									if (response.getData() != null) {
										Flux<CityDto> locationDTOFlux = Flux
												.just(convertToLocationDTO(response.getData()));
										return locationDTOFlux;
									} else {
										return Flux.empty();
									}
								}))
						.collectList().map(locationDTOList -> {
							AdminHolidayVO holidayVO = commonMapper.mapFromAdminHolidayBO(holiday);
							holidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");

							Flux<CityDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
							holidayVO.setHolidayLocation(combinedLocationDTOFlux);
							return holidayVO;
						}))
				.sort(Comparator.comparing(holidayVO -> holidayVO.getHolidayDate(),
						Comparator.nullsLast(Comparator.naturalOrder())))
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllHoliday() Completed"));
	}

	private CityDto convertToLocationDTO(CityDto locationData) {
		CityDto locationDTO = new CityDto();
		locationDTO.setId(locationData.getId());
		locationDTO.setCityName(locationData.getCityName());
		return locationDTO;
	}

	@Override
	public Mono<HolidayVO> updateHoliday(HolidayVO holidayVO, String empCode) {
		LOGGER.info("HolidayServiceImpl: updateHoliday Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		Mono<SystemConfigResponse> systemConfigResponseMono = webClientBuilder.build().get()
				.uri(Constants.SYSTEM_CONFIG_SERVICE_URL
						+ "/common/get-system-config-by-moduleName-constantName/HOLIDAY/MANDATORY_HOLIDAY_DAY_LIMIT")
				.retrieve().bodyToMono(SystemConfigResponse.class);

		return userResponseMono.flatMap(user -> {
			if (user == null || user.getData() == null) {
				holidayVO.setMessage("User doesn't exist");
				return Mono.just(holidayVO);
			}

			UserProfileDto userProfile = user.getData();

			return systemConfigResponseMono.flatMap(systemConfigResponse -> {
				if (systemConfigResponse == null || systemConfigResponse.getData() == null) {
					holidayVO.setMessage("System config doesn't exist");
					return Mono.just(holidayVO);
				}

				SystemConfigDto systemConfig = systemConfigResponse.getData();

				if (systemConfig.getConstantValue() == null) {
					holidayVO.setMessage("System config constant doesn't exist");
					return Mono.just(holidayVO);
				}
				return holidayVO.getHolidayLocation()
						.flatMap(location -> holidayLocationRepository.findByLocationId(location.getId())
								.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
								.collectList().map(holidays -> {
									long count = (long) holidays.stream()
											.filter(holiday -> !(holiday.getId().equals(holidayVO.getId())))
											.filter(holiday -> !holiday.isOptional()
													&& isSameYear(holiday.getHolidayDate(), holidayVO.getHolidayDate())&&
				                                    holiday.isEnabled())
											.count();
									LocationDto locationDto = new LocationDto();
									locationDto.setId(location.getId());
									locationDto.setCount(count);
									return locationDto;
								}))
						.flatMap(location -> {
							long count = location.getCount();
							if (count >= systemConfig.getConstantValue()
									&& "Mandatory".equals(holidayVO.getHolidayType())) {
								return webClientBuilder.build().get()
										.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/"
												+ location.getId())
										.retrieve().bodyToMono(CityResponse.class).flatMap(response -> {
											if (response.getData() != null) {
												return Mono.just(response.getData().getCityName());
											} else {
												return Mono.empty();
											}
										});
							} else {
								return Mono.empty();
							}
						}).collectList().flatMap(locationIds -> {
							if (!locationIds.isEmpty()) {
								String locationIdsString = String.join(", ", locationIds);
								holidayVO.setMessage("Mandatory holiday limit reached for year "
										+ holidayVO.getHolidayDate().getYear() + " for locations: "
										+ locationIdsString);
								return Mono.just(holidayVO);
							} else {
								return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday -> {
									return holidayRepository.findByHolidayDate(holidayVO.getHolidayDate())
											.filter(existing -> !existing.getId().equals(holidayVO.getId()))
											.hasElement().flatMap(exists -> {
												if (exists) {
													holidayVO.setMessage("Holiday with the same date already exists");
													return Mono.just(holidayVO);
												} else {
													existingHoliday.setHolidayDate(holidayVO.getHolidayDate());
													existingHoliday.setHolidayDay(holidayVO.getHolidayDay());
													existingHoliday.setHolidayName(holidayVO.getHolidayName());
													existingHoliday.setUpdatedBy(userProfile.getId());
													existingHoliday.setUpdatedDate(LocalDateTime.now());
													if ("Mandatory".equals(holidayVO.getHolidayType())) {
														existingHoliday.setOptional(false);
													} else if ("Optional".equals(holidayVO.getHolidayType())) {
														existingHoliday.setOptional(true);
													}

													return deleteLocationForHoliday(existingHoliday.getId())
															.then(saveLocationForHoliday(existingHoliday,
																	holidayVO.getHolidayLocation(),
																	userProfile.getId()))
															.then(holidayRepository.save(existingHoliday))
															.map(updatedHoliday -> {
																HolidayVO finalHolidayVO = commonMapper
																		.mapFromHolidayBO(updatedHoliday);

																finalHolidayVO
																		.setMessage("Holiday updated successfully");
																return finalHolidayVO;
															});
												}
											});
								}).switchIfEmpty(Mono.defer(() -> {
									holidayVO.setMessage("Holiday doesn't exist");
									return Mono.just(holidayVO);
								}));
							}
						});
			}).switchIfEmpty(Mono.defer(() -> {
				holidayVO.setMessage("System config response is empty");
				return Mono.just(holidayVO);
			}));
		}).switchIfEmpty(Mono.defer(() -> {
			holidayVO.setMessage("User response is empty");
			return Mono.just(holidayVO);
		})).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: updateHoliday() Completed");
		});
	}

	private Mono<Void> deleteLocationForHoliday(Integer holidayId) {
		LOGGER.info("HolidayServiceImpl : deleteLocationForHoliday Start");

		return holidayLocationRepository.deleteByHolidayId(holidayId).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: deleteLocationForHoliday() Completed");
		});
	}

	private Mono<Holiday> saveLocationForHoliday(Holiday holiday, Flux<CityDto> locationList, Integer userId) {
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

	@Override
	public Flux<AdminHolidayVO> getAllOptionalHolidayForAdmin() {
		LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForAdmin() Started");

		return holidayRepository.findAll().filter(Holiday::isOptional).filter(Holiday::isEnabled)
				.filter(holiday -> holiday.getHolidayDate().getYear() == Year.now().getValue())
				.flatMap(holiday -> holidayLocationRepository.findByHolidayId(holiday.getId())
						.flatMap(location -> webClientBuilder.build().get()
								.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/"
										+ location.getLocationId())
								.retrieve().bodyToMono(CityResponse.class).flatMapMany(response -> {
									if (response.getData() != null) {
										Flux<CityDto> locationDTOFlux = Flux
												.just(convertToLocationDTO(response.getData()));
										return locationDTOFlux;
									} else {
										return Flux.empty();
									}
								}))
						.collectList().map(locationDTOList -> {
							AdminHolidayVO holidayVO = commonMapper.mapFromAdminHolidayBO(holiday);
							holidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");

							Flux<CityDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
							holidayVO.setHolidayLocation(combinedLocationDTOFlux);
							return holidayVO;
						}))
				.sort(Comparator.comparing(holiday -> holiday.getHolidayDate(),
						Comparator.nullsLast(Comparator.naturalOrder())))
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForAdmin() Completed"));
	}

	@Override
	public Flux<AdminHolidayVO> getAllMandatoryHolidayForAdmin() {
		LOGGER.info("HolidayServiceImpl: getAllMandatoryHolidayForAdmin() Started");

		return holidayRepository.findAll().filter(holiday -> !holiday.isOptional()).filter(Holiday::isEnabled)
				.filter(holiday -> holiday.getHolidayDate().getYear() == Year.now().getValue())
				.flatMap(holiday -> holidayLocationRepository.findByHolidayId(holiday.getId())
						.flatMap(location -> webClientBuilder.build().get()
								.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/"
										+ location.getLocationId())
								.retrieve().bodyToMono(CityResponse.class).flatMapMany(response -> {
									if (response.getData() != null) {
										Flux<CityDto> locationDTOFlux = Flux
												.just(convertToLocationDTO(response.getData()));
										return locationDTOFlux;
									} else {
										return Flux.empty();
									}
								}))
						.collectList().map(locationDTOList -> {
							AdminHolidayVO holidayVO = commonMapper.mapFromAdminHolidayBO(holiday);
							holidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");

							Flux<CityDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
							holidayVO.setHolidayLocation(combinedLocationDTOFlux);
							return holidayVO;
						}))
				.sort(Comparator.comparing(holiday -> holiday.getHolidayDate(),
						Comparator.nullsLast(Comparator.naturalOrder())))
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllMandatoryHolidayForAdmin() Completed"));
	}

	@Override
	public Flux<HolidayVO> filterHoliday(HolidayVO holidayVO) {
		LOGGER.info("HolidayServiceImpl: filterHoliday() Started");

		if (holidayVO != null) {
			Flux<Holiday> holidayFlux;
			if (holidayVO.getHolidayName() == null) {
				holidayFlux = holidayRepository.findByHolidayDateGreaterThanEqualAndHolidayDateLessThanEqual(
						holidayVO.getFromDate(),
						(holidayVO.getToDate() != null) ? holidayVO.getToDate() : LocalDate.now().plusDays(1));
			} else if (holidayVO.getFromDate() == null) {
				holidayFlux = holidayRepository.findByHolidayNameAndHolidayDateLessThanEqual(holidayVO.getHolidayName(),
						(holidayVO.getToDate() != null) ? holidayVO.getToDate() : LocalDate.now());
			} else {
				holidayFlux = holidayRepository.findByHolidayNameAndHolidayDateBetween(holidayVO.getHolidayName(),
						holidayVO.getFromDate(),
						(holidayVO.getToDate() != null) ? holidayVO.getToDate() : LocalDate.now());
			}

			return holidayFlux.filter(Holiday::isEnabled).flatMap(holiday -> holidayLocationRepository
					.findByHolidayId(holiday.getId())
					.flatMap(location -> webClientBuilder.build().get()
							.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/" + location.getLocationId())
							.retrieve().bodyToMono(CityResponse.class).flatMapMany(response -> {
								if (response.getData() != null) {
									Flux<CityDto> locationDTOFlux = Flux.just(convertToLocationDTO(response.getData()));
									return locationDTOFlux;
								} else {
									return Flux.empty();
								}
							}))
					.collectList().map(locationDTOList -> {
						HolidayVO finalHolidayVO = commonMapper.mapFromHolidayBO(holiday);
						if ("Mandatory".equals(holidayVO.getHolidayType())) {
							finalHolidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");
						} else {
							finalHolidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "");
						}
						Flux<CityDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
						finalHolidayVO.setHolidayLocation(combinedLocationDTOFlux);
						return finalHolidayVO;
					}))
					.filter(holidayVOs -> "Mandatory".equals(holidayVO.getHolidayType()) ? !holidayVOs.isOptional()
							: holidayVOs.isOptional())
					.sort(Comparator.comparing(holiday -> holiday.getHolidayDate(),
							Comparator.nullsLast(Comparator.naturalOrder())))
					.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: filterHoliday() Completed"));

		} else {
			return Flux.empty();
		}
	}

	@Override
	public Flux<HolidayVO> filterHolidayWithType(HolidayVO holidayVO) {
		LOGGER.info("HolidayServiceImpl: filterHoliday() Started");

		if (holidayVO != null) {
			Flux<Holiday> holidayFlux;

			if (holidayVO.getHolidayLocationId() == null) {
				holidayFlux = holidayRepository.findAll()
						.filter(holiday -> holiday.getHolidayDate().getYear() == holidayVO.getYear())
						.filter(Holiday::isEnabled);
			} else if (holidayVO.getYear() == null) {
				holidayFlux = holidayLocationRepository.findByLocationId(holidayVO.getHolidayLocationId())
						.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
						.filter(Holiday::isEnabled);
			} else {
				holidayFlux = holidayLocationRepository.findByLocationId(holidayVO.getHolidayLocationId())
						.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
						.filter(holiday -> holiday.getHolidayDate().getYear() == holidayVO.getYear())
						.filter(Holiday::isEnabled);
			}

			return holidayFlux.filter(Holiday::isEnabled).flatMap(holiday -> holidayLocationRepository
					.findByHolidayId(holiday.getId())
					.flatMap(location -> webClientBuilder.build().get()
							.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/" + location.getLocationId())
							.retrieve().bodyToMono(CityResponse.class).flatMapMany(response -> {
								if (response.getData() != null) {
									Flux<CityDto> locationDTOFlux = Flux.just(convertToLocationDTO(response.getData()));
									return locationDTOFlux;
								} else {
									return Flux.empty();
								}
							}))
					.collectList().map(locationDTOList -> {
						HolidayVO finalHolidayVO = commonMapper.mapFromHolidayBO(holiday);
						finalHolidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");

						Flux<CityDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
						finalHolidayVO.setHolidayLocation(combinedLocationDTOFlux);
						return finalHolidayVO;
					}))
					.filter(holidayVOs -> "Mandatory".equals(holidayVO.getHolidayType()) ? !holidayVOs.isOptional()
							: holidayVOs.isOptional())
					.sort(Comparator.comparing(holiday -> holiday.getHolidayDate(),
							Comparator.nullsLast(Comparator.naturalOrder())))
					.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: filterHoliday() Completed"));
		}

		return Flux.empty();
	}

	@Override
	public Flux<HolidayVO> filterHolidayWithoutType(HolidayVO holidayVO) {
		LOGGER.info("HolidayServiceImpl: filterHoliday() Started");

		if (holidayVO != null) {
			Flux<Holiday> holidayFlux;

			if (holidayVO.getHolidayLocationId() != null && holidayVO.getHolidayType() == null
					&& holidayVO.getYear() == null) {
				holidayFlux = holidayLocationRepository.findByLocationId(holidayVO.getHolidayLocationId())
						.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
						.filter(Holiday::isEnabled);
			} else if (holidayVO.getHolidayLocationId() == null && holidayVO.getHolidayType() != null
					&& holidayVO.getYear() == null) {
				holidayFlux = holidayRepository.findAll()
						.filter(holidayVOs -> "Mandatory".equals(holidayVO.getHolidayType()) ? !holidayVOs.isOptional()
								: holidayVOs.isOptional())
						.filter(Holiday::isEnabled);
			} else if (holidayVO.getHolidayLocationId() == null && holidayVO.getHolidayType() == null
					&& holidayVO.getYear() != null) {
				holidayFlux = holidayRepository.findAll()
						.filter(holiday -> holiday.getHolidayDate().getYear() == holidayVO.getYear())
						.filter(Holiday::isEnabled);
			} else if (holidayVO.getHolidayLocationId() == null) {
				holidayFlux = holidayRepository.findAll()
						.filter(holiday -> holiday.getHolidayDate().getYear() == holidayVO.getYear())
						.filter(holidayVOs -> "Mandatory".equals(holidayVO.getHolidayType()) ? !holidayVOs.isOptional()
								: holidayVOs.isOptional())
						.filter(Holiday::isEnabled);
			} else if (holidayVO.getYear() == null) {
				holidayFlux = holidayLocationRepository.findByLocationId(holidayVO.getHolidayLocationId())
						.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
						.filter(holidayVOs -> "Mandatory".equals(holidayVO.getHolidayType()) ? !holidayVOs.isOptional()
								: holidayVOs.isOptional())
						.filter(Holiday::isEnabled);
			} else if (holidayVO.getHolidayType() == null) {
				holidayFlux = holidayLocationRepository.findByLocationId(holidayVO.getHolidayLocationId())
						.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
						.filter(holiday -> holiday.getHolidayDate().getYear() == holidayVO.getYear())
						.filter(Holiday::isEnabled);
			} else {
				holidayFlux = holidayLocationRepository.findByLocationId(holidayVO.getHolidayLocationId())
						.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
						.filter(holiday -> holiday.getHolidayDate().getYear() == holidayVO.getYear())
						.filter(holidayVOs -> "Mandatory".equals(holidayVO.getHolidayType()) ? !holidayVOs.isOptional()
								: holidayVOs.isOptional())
						.filter(Holiday::isEnabled);
			}

			return holidayFlux.filter(Holiday::isEnabled).flatMap(holiday -> holidayLocationRepository
					.findByHolidayId(holiday.getId())
					.flatMap(location -> webClientBuilder.build().get()
							.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/" + location.getLocationId())
							.retrieve().bodyToMono(CityResponse.class).flatMapMany(response -> {
								if (response.getData() != null) {
									Flux<CityDto> locationDTOFlux = Flux.just(convertToLocationDTO(response.getData()));
									return locationDTOFlux;
								} else {
									return Flux.empty();
								}
							}))
					.collectList().map(locationDTOList -> {
						HolidayVO finalHolidayVO = commonMapper.mapFromHolidayBO(holiday);
						finalHolidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");

						Flux<CityDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
						finalHolidayVO.setHolidayLocation(combinedLocationDTOFlux);
						return finalHolidayVO;
					}))
					.sort(Comparator.comparing(holiday -> holiday.getHolidayDate(),
							Comparator.nullsLast(Comparator.naturalOrder())))
					.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: filterHoliday() Completed"));
		}

		return Flux.empty();
	}

	@Override
	public Flux<UserHolidayVO> getAllOptionalHolidayForUser(String empCode) {
		LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser Start");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					if (userResponse == null || userResponse.getData() == null) {
						return Flux.empty();
					}

					UserProfileDto userProfile = userResponse.getData();

					return webClientBuilder.build().get()
							.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-loc-cities-by-user-id/"
									+ userProfile.getId())
							.retrieve().bodyToMono(CityResponse.class).flatMapMany(cityResponse -> {
								if (cityResponse == null || cityResponse.getData() == null) {
									return Flux.empty();
								}

								CityDto cityDto = cityResponse.getData();

								return holidayLocationRepository.findByLocationId(cityDto.getId())
										.flatMap(holidayLocation -> holidayRepository
												.findById(holidayLocation.getHolidayId()).filter(Holiday::isEnabled)
												.filter(Holiday::isOptional).filter(holiday -> holiday.getHolidayDate()
														.getYear() == Year.now().getValue())
												.map(commonMapper::mapFromUserHolidayBO));
							});
				}).sort(Comparator.comparing(UserHolidayVO::getId).reversed())
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser Completed"));
	}

	@Override
	public Flux<HolidayVO> getAllNonOptionalHolidayForUser(String empCode) {
		LOGGER.info("HolidayServiceImpl: getAllNonOptionalHolidayForUser Start");

		return webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class).flatMapMany(userResponse -> {
					if (userResponse == null || userResponse.getData() == null) {
						return Flux.empty();
					}

					UserProfileDto userProfile = userResponse.getData();

					return webClientBuilder.build().get()
							.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-loc-cities-by-user-id/"
									+ userProfile.getId())
							.retrieve().bodyToMono(CityResponse.class).flatMapMany(cityResponse -> {
								if (cityResponse == null || cityResponse.getData() == null) {
									return Flux.empty();
								}

								CityDto cityDto = cityResponse.getData();

								return holidayLocationRepository.findByLocationId(cityDto.getId())
										.flatMap(holidayLocation -> holidayRepository
												.findById(holidayLocation.getHolidayId()).filter(Holiday::isEnabled)
												.filter(holiday -> !holiday.isOptional())
												.map(commonMapper::mapFromHolidayBO));
							});
				}).sort(Comparator.comparing(HolidayVO::getId).reversed())
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllNonOptionalHolidayForUser Completed"));
	}

	@Override
	public Flux<UserHolidayVO> getAllHolidayForUserWithoutYear(String empCode) {
		LOGGER.info("HolidayServiceImpl: getAllHolidayForUser Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		Flux<UserHolidayVO> selectedHolidayFlux = processSelectedHoliday(userResponseMono, true);
		Flux<UserHolidayVO> nonOptionalHolidayFlux = processHoliday(userResponseMono, false);

		return Flux.merge(selectedHolidayFlux, nonOptionalHolidayFlux)
				.sort(Comparator.comparing(UserHolidayVO::getId).reversed())
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllHolidayForUser Completed"));
	}
	


	@Override
	public Flux<UserHolidayVO> getAllHolidayForUser(String empCode, Integer year) {
		LOGGER.info("HolidayServiceImpl: getAllHolidayForUser Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		Flux<UserHolidayVO> selectedHolidayFlux = processSelectedHoliday(userResponseMono, true);
		Flux<UserHolidayVO> nonOptionalHolidayFlux = processHoliday(userResponseMono, false);

		return Flux.merge(selectedHolidayFlux, nonOptionalHolidayFlux)
				.filter(holiday -> holiday.getHolidayDate().getYear() == year)
				.sort(Comparator.comparing(UserHolidayVO::getId).reversed())
				.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllHolidayForUser Completed"));
	}

	public Flux<UserHolidayVO> processSelectedHoliday(Mono<UserResponse> userResponseMono, boolean isOptional) {
		LOGGER.info("HolidayServiceImpl: processSelectedHoliday Start");

		return userResponseMono.flatMapMany(userResponse -> {
			if (userResponse == null || userResponse.getData() == null) {
				return Flux.empty();
			}

			UserProfileDto userProfile = userResponse.getData();
			return optionalHolidayRepository.findByUserId(userProfile.getId())
					.flatMap(optionalHoliday -> holidayRepository.findById(optionalHoliday.getHolidayId())
							.filter(Holiday::isEnabled).map(holiday -> {
								UserHolidayVO holidayVO = commonMapper.mapFromUserHolidayBO(holiday);
								holidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");
								return holidayVO;
							}))
					.switchIfEmpty(Flux.empty()).sort(Comparator.comparing(UserHolidayVO::getId).reversed())
					.doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: processSelectedHoliday() Completed"));

		});
	}

	private Flux<UserHolidayVO> processHoliday(Mono<UserResponse> userResponseMono, boolean isOptional) {
		LOGGER.info("HolidayServiceImpl: processHoliday Start");

		return userResponseMono.flatMapMany(userResponse -> {
			if (userResponse == null || userResponse.getData() == null) {
				return Flux.empty();
			}

			UserProfileDto userProfile = userResponse.getData();

			return webClientBuilder.build().get()
					.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-loc-cities-by-user-id/" + userProfile.getId())
					.retrieve().bodyToMono(CityResponse.class).flatMapMany(cityResponse -> {
						if (cityResponse == null || cityResponse.getData() == null) {
							return Flux.empty();
						}

						CityDto cityDto = cityResponse.getData();

						return holidayLocationRepository.findByLocationId(cityDto.getId())
								.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId())
										.filter(Holiday::isEnabled)
										.filter(holiday -> holiday.isOptional() == isOptional).map(holiday -> {
											UserHolidayVO holidayVO = commonMapper.mapFromUserHolidayBO(holiday);
											holidayVO.setHolidayType(holiday.isOptional() ? "Optional" : "Mandatory");
											return holidayVO;
										}));
					});
		}).doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: processHoliday() Completed"));

	}

	@Override
	public Flux<HolidayVO> selectOptionalHolidayForUser(List<HolidayVO> holidayVOs, String empCode) {
		LOGGER.info("HolidayServiceImpl: selectOptionalHolidayForUser Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		return Flux.fromIterable(holidayVOs).flatMap(holidayVO -> userResponseMono.flatMapMany(user -> {
			if (user != null && user.getData() != null) {
				return processHolidayVO(holidayVO, user);
			} else {
				return Flux.empty();
			}
		})).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: selectOptionalHolidayForUser() Completed");
		});
	}

	private Mono<HolidayVO> processHolidayVO(HolidayVO holidayVO, UserResponse user) {
		LOGGER.info("HolidayServiceImpl: processHolidayVO Start");

		UserProfileDto userProfile = user.getData();
		OptionalHoliday optionalHoliday = new OptionalHoliday();
		optionalHoliday.setUserId(userProfile.getId());
		optionalHoliday.setHolidayId(holidayVO.getId());

		return optionalHolidayRepository.save(optionalHoliday).thenReturn(holidayVO).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: processHolidayVO() Completed");
		});
	}

	@Override
	public Mono<Boolean> isOptionalHolidaySelected(String empCode) {
		LOGGER.info("HolidayServiceImpl: isOptionalHolidaySelected Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		return userResponseMono.flatMap(user -> {
			if (user == null || user.getData() == null) {
				return Mono.just(false);
			}

			UserProfileDto userProfile = user.getData();

			return optionalHolidayRepository.findByUserId(userProfile.getId())
					.flatMap(optionalHoliday -> holidayRepository.findById(optionalHoliday.getHolidayId()))
	                .filter(holiday -> holiday.getHolidayDate().getYear() == Year.now().getValue() && holiday.isEnabled())
	                .hasElements();
		}).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: isOptionalHolidaySelected() Completed");
		});
	}

	@Override
	public Mono<Integer> getNumberOfOptionalHolidayToBeSelected(String empCode) {
		LOGGER.info("HolidayServiceImpl: getNumberOfOptionalHolidayToBeSelected Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		 Mono<SystemConfigResponse> systemConfigResponseMono = webClientBuilder.build().get()
		            .uri(Constants.SYSTEM_CONFIG_SERVICE_URL + "/common/get-system-config-by-moduleName-constantName/HOLIDAY/HOLIDAY_DAY_LIMIT")
		            .retrieve().bodyToMono(SystemConfigResponse.class);

		    Mono<SystemConfigResponse> systemConfigResponseMono1 = webClientBuilder.build().get()
		            .uri(Constants.SYSTEM_CONFIG_SERVICE_URL + "/common/get-system-config-by-moduleName-constantName/HOLIDAY/MANDATORY_HOLIDAY_DAY_LIMIT")
		            .retrieve().bodyToMono(SystemConfigResponse.class);

		return Mono.zip(userResponseMono, systemConfigResponseMono, systemConfigResponseMono1).flatMap(tuple -> {
			UserResponse userResponse = tuple.getT1();
			SystemConfigResponse systemConfigResponse = tuple.getT2();
			SystemConfigResponse systemConfigResponse1 = tuple.getT3();

			if (userResponse == null || systemConfigResponse == null || systemConfigResponse.getData() == null
					|| systemConfigResponse1 == null || systemConfigResponse1.getData() == null) {
				return Mono.just(-1);
			}

			SystemConfigDto systemConfig = systemConfigResponse.getData();
			SystemConfigDto systemConfig1 = systemConfigResponse1.getData();

			int holidayDayLimit = systemConfig.getConstantValue();
			int mandatoryHolidayDayLimit = systemConfig1.getConstantValue();

			int numberOfOptionalHolidays = holidayDayLimit - mandatoryHolidayDayLimit;

			return Mono.just(numberOfOptionalHolidays);
		}).onErrorResume(ex -> Mono.just(-1)).doOnTerminate(() -> {
			LOGGER.info("HolidayServiceImpl: getNumberOfOptionalHolidayToBeSelected() Completed");
		});
	}

//	@Override
//	public Mono<Integer> getNumberOfOptionalHolidayToBeSelected(String empCode) {
//		LOGGER.info("HolidayServiceImpl: getNumberOfOptionalHolidayToBeSelected Start");
//
//		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
//				.bodyToMono(UserResponse.class);
//
//		Mono<SystemConfigResponse> systemConfigResponseMono = webClientBuilder.build().get()
//				.uri(Constants.LEAVE_SERVICE_URL + "/leave/get-leave-approval-constant/HOLIDAY/HOLIDAY_DAY_LIMIT")
//				.retrieve().bodyToMono(SystemConfigResponse.class);
//
//		return Mono.zip(userResponseMono, systemConfigResponseMono).flatMap(tuple -> {
//			UserResponse user = tuple.getT1();
//			SystemConfigResponse systemConfigResponse = tuple.getT2();
//
//			if (user == null || user.getData() == null || systemConfigResponse == null
//					|| systemConfigResponse.getData() == null) {
//				return Mono.just(-1);
//			}
//
//			UserProfileDto userProfile = user.getData();
//			SystemConfigDto systemConfig = systemConfigResponse.getData();
//
//			return webClientBuilder.build().get()
//					.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-loc-cities-by-user-id/" + userProfile.getId())
//					.retrieve().bodyToMono(CityResponse.class).flatMap(cityResponse -> {
//						if (cityResponse == null || cityResponse.getData() == null) {
//							return Mono.just(-1);
//						}
//
//						CityDto cityDto = cityResponse.getData();
//
//						return holidayLocationRepository.findByLocationId(cityDto.getId())
//								.flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId())
//										.filter(Holiday::isEnabled).filter(holiday -> !holiday.isOptional()).
//							               filter(holiday -> holiday.getHolidayDate().getYear() == Year.now().getValue()).flux())
//								.collectList().map(holidays -> systemConfig.getConstantValue() - holidays.size());
//					});
//		}).onErrorResume(ex -> Mono.just(-1)).doOnTerminate(() -> {
//			LOGGER.info("HolidayServiceImpl: getNumberOfOptionalHolidayToBeSelected() Completed");
//		});
//	}

	@Override
	public Mono<HolidayVO> deleteHoliday(HolidayVO holidayVO, String empCode) {
		LOGGER.info("HolidayServiceImpl : deleteHoliday Start");

		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		return userResponseMono.flatMap(user -> {
			if (user != null && user.getData() != null) {
				UserProfileDto userProfile = user.getData();
				return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday -> {
					existingHoliday.setUpdatedBy(userProfile.getId());
					existingHoliday.setUpdatedDate(LocalDateTime.now());
					existingHoliday.setEnabled(false);
					return holidayRepository.save(existingHoliday).map(savedHoliday -> {
						HolidayVO newHolidayVO = commonMapper.mapFromHolidayBO(existingHoliday);
						newHolidayVO.setMessage("Holiday deleted successfully");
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

//	public Mono<Void> save(FilePart filePart) {
//	    return filePart.content()
//	            .flatMap(dataBuffer -> {
//	                byte[] bytes = new byte[dataBuffer.readableByteCount()];
//	                dataBuffer.read(bytes);
//	                return Mono.just(bytes);
//	            })
//	            .flatMap(excelBytes -> Helper.convertExcelToListOfProduct(excelBytes))
//	            .flatMap(holidayVO -> holidayRepository.save(commonMapper.mapFromHolidayVO(holidayVO)))
//	            .doOnNext(savedProduct -> System.out.println("Saved product: " + savedProduct))
//	            .doOnError(error -> System.err.println("Error saving products: " + error))
//	            .then(); // Use then() instead of flatMap to handle void return type
//	}

//	public Mono<HolidayVO> save(FilePart filePart, String empCode) {
//	    AtomicBoolean conditionMet = new AtomicBoolean(false);
//	    AtomicReference<String> storedMessage = new AtomicReference<>(null);
//
//	    return filePart.content()
//	            .flatMap(dataBuffer -> {
//	                byte[] bytes = new byte[dataBuffer.readableByteCount()];
//	                dataBuffer.read(bytes);
//	                return Mono.just(bytes);
//	            })
//	            .flatMap(excelBytes -> Helper.convertExcelToListOfProduct(excelBytes))
//	            .concatMap(holidayVO -> Mono.defer(() -> {
//	                System.out.println("Before condition check. Condition Met: " + conditionMet.get());
//	                if (conditionMet.get()) {
//	                    System.out.println("Condition is met, returning immediately");
//	                    return Mono.just(holidayVO);
//	                }
//
//	                return processHolidayLocation(holidayVO, empCode)
//	                        .flatMap(result -> {
//	                            if ("Mandatory holiday limit reached".equals(result.getWarning())) {
//	                                System.out.println("Entered");
//	                                storedMessage.set(result.getMessage());
//	                                conditionMet.set(true);
//	                                System.out.println("Condition Met after setting: " + conditionMet.get());
//	                                return Mono.just(holidayVO);
//	                            } else {
//	                                return holidayRepository.save(commonMapper.mapFromHolidayVO(holidayVO))
//	                                        .doOnNext(savedProduct -> System.out.println("Saved product: " + savedProduct))
//	                                        .then();
//	                            }
//	                        });
//	            }))
//	            .doOnError(error -> System.err.println("Error saving products: " + error))
//	            .then(Mono.defer(() -> {
//	                if (conditionMet.get()) {
//	                	HolidayVO holidayVO = new HolidayVO();
//	                	System.out.println(storedMessage.get());
//	                    holidayVO.setMessage(storedMessage.get());
//	                    return Mono.just(holidayVO);
//	                } else {
//	                	HolidayVO holidayVO = new HolidayVO();
//	                    holidayVO.setMessage("Condition not met");
//	                    return Mono.just(holidayVO);
//	                }
//	            }));
//	}
//	
//	public Mono<Void> saveHoliday(byte[] excelBytes, int id) {
//	    System.out.println("Processing file in saveHoliday");
//
//	    return Helper.convertExcelToListOfProduct(excelBytes)
//	            .flatMap(savedHolidayVO ->
//	                    Flux.fromArray(savedHolidayVO.getLocationNames().split(","))
//	                            .map(String::trim)
//	                            .distinct()
//	                            .collectList()
//	                            .flatMap(locationList ->
//	                            		Holiday holiday = commonMapper.mapFromHolidayVO(savedHolidayVO);
//	                            		holiday.setEnabled(true);
//	                            		holiday.setCreatedBy(id);
//	                            		holiday.setCreatedDate(LocalDateTime.now());
//	                            		holiday.setUpdatedBy(id);
//	                            		holiday.setUpdatedDate(LocalDateTime.now());
//	                            		
//	                                    holidayRepository.save(holiday)
//	                                            .thenMany(Flux.fromIterable(locationList)
//	                                                    .flatMap(location ->
//	                                                            webClientBuilder.build().get()
//	                                                                    .uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-name/" + location)
//	                                                                    .retrieve()
//	                                                                    .bodyToMono(CityResponse.class)
//	                                                                    .flatMap(response -> {
//	                                                                        HolidayLocation holidayLocation = new HolidayLocation();
//	                                                                        holidayLocation.setHolidayId(savedHolidayVO.getId()); // Use the savedHolidayVO.getId() or appropriate field
//	                                                                        holidayLocation.setLocationId(response.getData().getId());
//	                                                                        return holidayLocationRepository.save(holidayLocation);
//	                                                                    })
//	                                                    )
//	                                            )
//	                                            .then() // Convert Flux<Void> to Mono<Void>
//	                            )
//	            ).then();
//	}

	public Mono<Void> saveHoliday(byte[] excelBytes, int id) {
		return Helper.convertExcelToListOfProduct(excelBytes).flatMap(savedHolidayVO -> {
			return Flux.fromArray(savedHolidayVO.getLocationNames().split(",")).map(String::trim).distinct()
					.collectList().flatMap(locationList -> {
						Holiday holiday = commonMapper.mapFromHolidayVO(savedHolidayVO);
						holiday.setEnabled(true);
						holiday.setCreatedBy(id);
						holiday.setCreatedDate(LocalDateTime.now());
						holiday.setUpdatedBy(id);
						holiday.setUpdatedDate(LocalDateTime.now());
						return holidayRepository.save(holiday).thenMany(Flux.fromIterable(locationList)
								.flatMap(location -> webClientBuilder.build().get()
										.uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-name/" + location)
										.retrieve().bodyToMono(CityResponse.class).flatMap(response -> {
											HolidayLocation holidayLocation = new HolidayLocation();
											holidayLocation.setHolidayId(holiday.getId());
											holidayLocation.setLocationId(response.getData().getId());
											return holidayLocationRepository.save(holidayLocation);
										})))
								.then(); 
					});
		}).then();
	}

	public Mono<HolidayVO> uploadHoliday(FilePart filePart, String empCode, Integer year) {
		final byte[][] excelBytesContainer = { null }; 
		Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
				.bodyToMono(UserResponse.class);

		return userResponseMono.flatMap(userResponse -> {
			UserProfileDto user = userResponse.getData();
			return filePart.content().flatMap(dataBuffer -> {
				byte[] bytes = new byte[dataBuffer.readableByteCount()];
				dataBuffer.read(bytes);
				excelBytesContainer[0] = bytes;
				return Mono.just(bytes);
			}).flatMap(bytes -> Helper.convertExcelToListOfProduct(bytes)).flatMap(holidayVO -> {

				return Flux.just(holidayVO);

			}).collectList().flatMap(holidayVOList -> {

				return processHoliday(holidayVOList, empCode, year).flatMap(result -> {
					if ("Mandatory holiday limit reached".equals(result.getWarning())) {
						HolidayVO holidayVO = new HolidayVO();
						holidayVO.setMessage(result.getMessage());
						return Mono.just(holidayVO);
					} else if ("Repeating holiday dates found in excel.".equals(result.getWarning())) {
						HolidayVO holidayVO = new HolidayVO();
						holidayVO.setMessage(result.getWarning());
						return Mono.just(holidayVO);
					}

					else if ("Repeating enabled holiday dates which are already present in database is found.".equals(result.getWarning())) {
						HolidayVO holidayVO = new HolidayVO();
						holidayVO.setMessage(result.getWarning());
						return Mono.just(holidayVO);
					}

					else {
						return saveHoliday(excelBytesContainer[0], user.getId())
							    .then(Mono.just(createSuccessfulHolidayVO()));
					}
				}).defaultIfEmpty(new HolidayVO());
			});
		});
	}

	private HolidayVO createSuccessfulHolidayVO() {
	    HolidayVO holidayVO = new HolidayVO();
	    holidayVO.setMessage("Holidays added successfully.");
	    return holidayVO;
	}
	
	private Mono<HolidayVO> processHoliday(List<HolidayVO> holidayVOList, String empCode, Integer year) {
		return Flux.fromIterable(holidayVOList).filter(holidayVO -> !holidayVO.isOptional()).flatMap(holidayVO -> {
			if (!holidayVO.isOptional()) {
				return Flux.fromArray(holidayVO.getLocationNames().split(",")).map(String::trim).distinct();
			} else {
				return Mono.empty();
			}
		}).collectList().flatMap(locations -> {

			return processHolidayLocation(locations, holidayVOList, empCode, year).flatMap(result -> {
				if ("Mandatory holiday limit reached".equals(result.getWarning())) {
					HolidayVO holidayVO = new HolidayVO();
					holidayVO.setWarning("Mandatory holiday limit reached");
					holidayVO.setMessage(result.getMessage());
					return Mono.just(holidayVO);
				} else {
					List<LocalDate> holidayDates = holidayVOList.stream().map(HolidayVO::getHolidayDate)
							.collect(Collectors.toList());

					Set<LocalDate> uniqueDates = new HashSet<>();
					for (LocalDate date : holidayDates) {
						if (!uniqueDates.add(date)) {
							HolidayVO holidayVO = new HolidayVO();
							holidayVO.setWarning("Repeating holiday dates found in excel.");

							return Mono.just(holidayVO);

						}
					}

					return holidayRepository.findAll()
							.filter(holiday -> holiday.isEnabled() && holiday.getHolidayDate().getYear() == year)
							.map(Holiday::getHolidayDate).collect(Collectors.toSet())
							.flatMap(enabledDates -> {
								for (LocalDate date : holidayDates) {
									if (enabledDates.contains(date)) {
										HolidayVO holidayVO = new HolidayVO();
										holidayVO.setWarning("Repeating enabled holiday dates which are already present in database is found.");
										return Mono.just(holidayVO);
									}
								}
								HolidayVO holidayVO = new HolidayVO();
								holidayVO.setWarning("Validation successful");
								return Mono.just(holidayVO);
							}).switchIfEmpty(Mono.defer(() -> {
								HolidayVO holidayVO = new HolidayVO();
								holidayVO.setWarning("Validation successful");
								return Mono.just(holidayVO);
							}));

				}
			});
		});
	}



	private Mono<HolidayVO> processHolidayLocation(List<String> distinctLocations, List<HolidayVO> holidayVOList, String empCode, Integer year) {
	    List<String> locationNames = distinctLocations;

	    Mono<SystemConfigResponse> systemConfigResponseMono = webClientBuilder.build().get()
	            .uri(Constants.SYSTEM_CONFIG_SERVICE_URL
	                    + "/common/get-system-config-by-moduleName-constantName/HOLIDAY/MANDATORY_HOLIDAY_DAY_LIMIT")
	            .retrieve().bodyToMono(SystemConfigResponse.class);

	    return systemConfigResponseMono.flatMap(systemConfigResponse -> {
	        SystemConfigDto systemConfig = systemConfigResponse.getData();

	        return Flux.fromIterable(locationNames)
	                .flatMap(location -> webClientBuilder.build().get()
	                        .uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-name/" + location)
	                        .retrieve().bodyToMono(CityResponse.class)
	                        .flatMap(locationData -> holidayLocationRepository.findByLocationId(locationData.getData().getId())
	                                .flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
	                                .collectList()
	                                .map(holidays -> {
	                                    String targetLocation = location;

	                                    Mono<Long> locationCountMono = Flux.fromIterable(holidayVOList)
	                                            .flatMap(holidayVO -> Flux.fromArray(holidayVO.getLocationNames().split(","))
	                                                    .map(String::trim)
	                                                    .filter(locationName -> locationName.equals(targetLocation))
	                                                    .count())
	                                            .reduce(Long::sum);

	                                    return locationCountMono.flatMap(locationCount -> {
	                                        long count = (long) holidays.stream()
	                                                .filter(holiday -> !holiday.isOptional() && isSameYear(holiday.getHolidayDate(), LocalDate.ofYearDay(year, 1)))
	                                                .count();
	                                        LocationDto locationDto = new LocationDto();
	                                        locationDto.setId(locationData.getData().getId());
	                                        locationDto.setCount(count+locationCount);
	                                        return Mono.just(locationDto);
	                                    });
	                                })
	                        ))
	                .flatMap(locationDtoMono ->
	                        locationDtoMono.flatMap(locationDto -> {
	                            long count = locationDto.getCount();
	                            if (count >= systemConfig.getConstantValue()) {
	                                return webClientBuilder.build().get()
	                                        .uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/" + locationDto.getId())
	                                        .retrieve().bodyToMono(CityResponse.class)
	                                        .flatMap(response -> {
	                                            if (response.getData() != null) {
	                                                return Mono.just(response.getData().getCityName());
	                                            } else {
	                                                return Mono.empty();
	                                            }
	                                        });
	                            } else {
	                                return Mono.empty();
	                            }
	                        })
	                )
	                .collectList()
	                .flatMap(locationIds -> {
	                    if (!locationIds.isEmpty()) {
	                        String locationIdsString = String.join(", ", locationIds);
	                        HolidayVO holidayVO = new HolidayVO();
	                        holidayVO.setWarning("Mandatory holiday limit reached");
	                        holidayVO.setMessage("Mandatory holiday limit exceeds the predefined limit for year " + year + " for locations: " + locationIdsString);
	                        return Mono.just(holidayVO);
	                    } else {
	                        HolidayVO holidayVO = new HolidayVO();
	                        holidayVO.setWarning("Mandatory holiday not limit reached");
	                        return Mono.just(holidayVO);
	                    }
	                });
	    });
	}

	@Override
	public Flux<UserHolidayVO> getAllFilteredHolidayForUser(String empCode, HolidayVO holidayVO) {
		// TODO Auto-generated method stub
		return null;
	}





//	private Mono<HolidayVO> processHolidayLocation(HolidayVO holidayVO, String empCode) {
//	    // Extract location information from holidayVO
//	    String locationNames = holidayVO.getLocationNames(); // assuming you have a method to get location names
//
//	    // Split location names by comma
//	    String[] locations = locationNames.split(", ");
//	    Mono<UserResponse> userResponseMono = webClientBuilder.build().get()
//	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
//	            .retrieve()
//	            .bodyToMono(UserResponse.class);
//
//	    Mono<SystemConfigResponse> systemConfigResponseMono = webClientBuilder.build().get()
//	            .uri(Constants.COMMON_SERVICE_URL + "/common/get-system-config-by-moduleName-constantName/HOLIDAY/MANDATORY_HOLIDAY_DAY_LIMIT")
//	            .retrieve().bodyToMono(SystemConfigResponse.class);
//
//	    // For each location, check the mandatory holiday limit
//	    return Mono.zip(userResponseMono, systemConfigResponseMono).flatMap(tuple -> {
//	        UserResponse user = tuple.getT1();
//	        SystemConfigResponse systemConfigResponse = tuple.getT2();
//	        UserProfileDto userProfile = user.getData();
//	        SystemConfigDto systemConfig = systemConfigResponse.getData();
//
//	        return Flux.fromArray(locations)
//	                .flatMap(location -> webClientBuilder.build().get()
//	                        .uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-name/" + location)
//	                        .retrieve().bodyToMono(CityResponse.class)
//	                        .flatMap(locationData -> holidayLocationRepository.findByLocationId(locationData.getData().getId())
//	                                .flatMap(holidayLocation -> holidayRepository.findById(holidayLocation.getHolidayId()))
//	                                .collectList()
//	                                .map(holidays -> {
//	                                    int count = (int) holidays.stream()
//	                                            .filter(holiday -> !holiday.isOptional() && isSameYear(holiday.getHolidayDate(), holidayVO.getHolidayDate()))
//	                                            .count();
//	                                    LocationDto locationDto = new LocationDto();
//	                                    locationDto.setId(locationData.getData().getId());
//	                                    locationDto.setCount(count);
//	                                    return locationDto;
//	                                })
//	                        )
//	                )
//	                .flatMap(locationDto -> {
//	                    int count = locationDto.getCount();
//	                    if (count >= systemConfig.getConstantValue() && !holidayVO.isOptional()) {
//	                        return webClientBuilder.build().get()
//	                                .uri(Constants.USER_SERVICE_URL + "/api/user/get-city-By-Id/" + locationDto.getId())
//	                                .retrieve().bodyToMono(CityResponse.class)
//	                                .flatMap((Response -> {
//	                                    if (Response.getData() != null) {
//	                                      
//	                                        return Mono.just(Response.getData().getCityName());
//	                                    } else {
//	                                        return Mono.empty();
//	                                    }
//	                                }));
//	                    } else {
//	                        return Mono.empty();
//	                    }
//	                })
//	                .collectList()
//	                .flatMap(LocationIds -> {
//	                    if (!LocationIds.isEmpty()) {
//	                    	String locationIdsString = String.join(", ", LocationIds);
//	                    	holidayVO.setWarning("Mandatory holiday limit reached");
//	                    	holidayVO.setMessage("Mandatory holiday limit reached for year "+holidayVO.getHolidayDate().getYear() +" for locations: " + locationIdsString);
//							return Mono.just(holidayVO);	                        
//	                    } else {
//	                    	holidayVO.setWarning("Mandatory holiday not limit reached");
//							return Mono.just(holidayVO);		                
//	                    }
//	                });
//	    });
//	}

//	@Override
//	public Mono<HolidayVO> createOptionalHoliday(List<HolidayVO> holidayVOs, String empCode) {
//		LOGGER.info("HolidayServiceImpl: createOptionalHoliday Start");
//
//		Mono<UserResponseDto> userResponseMonoDto = webClientBuilder.build().get()
//				.uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
//				.bodyToMono(UserResponseDto.class);
//
//		return userResponseMonoDto.flatMap(user -> {
//			if (user != null && user.getData() != null) {
//				UserProfileDto userProfile = user.getData();
//
//				return Flux.fromIterable(holidayVOs).flatMap(holidayVO -> {
//					return holidayRepository.findById(holidayVO.getId()).flatMap(existingHoliday -> {
//						existingHoliday.setOptional(true);
//
//						return holidayRepository.findAll().collectList().flatMap(holidays -> {
//							int latestOptionalGroup = holidays.stream().filter(Holiday::isOptional)
//									.mapToInt(Holiday::getOptionalGroup).max().orElse(0);
//
//							existingHoliday.setOptionalGroup(latestOptionalGroup + 1);
//							existingHoliday.setUpdatedBy(userProfile.getId());
//							existingHoliday.setUpdatedDate(LocalDateTime.now());
//
//							return holidayRepository.save(existingHoliday).thenReturn(holidayVO);
//						});
//					});
//				}).next().doOnTerminate(() -> LOGGER.info("Optional holiday creation completed."));
//			} else {
//				HolidayVO holidayVO = new HolidayVO();
//				holidayVO.setMessage("User doesn't exist");
//				return Mono.just(holidayVO);
//			}
//		}).switchIfEmpty(Mono.defer(() -> {
//			HolidayVO holidayVO = new HolidayVO();
//			holidayVO.setMessage("User doesn't exist");
//			return Mono.just(holidayVO);
//		}));
//	}
//

//

//

//
//	@Override
//	public Flux<HolidayVO> getAllHoliday() {
//	    LOGGER.info("HolidayServiceImpl: getAllHoliday() Started");
//
//	    return holidayRepository.findAll()
//	            .filter(Holiday::isEnabled)
//	            .flatMap(holiday ->
//	                    holidayLocationRepository.findByHolidayId(holiday.getId())
//	                            .flatMap(location -> webClientBuilder.build()
//	                                    .get()
//	                                    .uri(Constants.USER_SERVICE_URL + "/api/user/get-all-Office-Location-By-Id/" + location.getLocationId())
//	                                    .retrieve()
//	                                    .bodyToMono(LocationResponse.class)
//	                                    .flatMapMany(response -> {
//	                                        if (response.getData() != null) {
//	                                            Flux<LocationDto> locationDTOFlux = Flux.just(convertToLocationDTO(response.getData()));
//	                                            return locationDTOFlux;
//	                                        } else {
//	                                            return Flux.empty();
//	                                        }
//	                                    })
//	                            )
//	                            .collectList()  
//	                            .map(locationDTOList -> {
//	                                HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
//	                                Flux<LocationDto> combinedLocationDTOFlux = Flux.fromIterable(locationDTOList);
//	                                holidayVO.setHolidayLocation(combinedLocationDTOFlux);
//	                                return holidayVO;
//	                            })
//	            )
//	            .sort(Comparator.comparing(HolidayVO::getId))
//	            .doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllHoliday() Completed"));
//	}
//
//
//	private LocationDto convertToLocationDTO(LocationDto locationData) {
//	    LocationDto locationDTO = new LocationDto();
//	    locationDTO.setId(locationData.getId());
//	    locationDTO.setLocation(locationData.getLocation());
//	    return locationDTO;
//	}
//
//
//	@Override
//	public Flux<HolidayLocationVO> getAllHolidayForUser(String empCode) {
//		return null;
//		
//	}
//	
//	
//	
//	@Override
//	public Flux<HolidayVO> getAllOptionalHolidayForUser(String empCode) {
//	    LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Started");
//
//	    Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
//	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
//	            .retrieve().bodyToMono(UserResponseDto.class);
//
//	    return userResponseMono.flatMapMany(user -> {
//	        if (user != null && user.getData() != null) {
//	            UserProfileDto userProfile = user.getData();
//
//	            Flux<Holiday> allHolidaysFlux = holidayRepository.findByIsOptional(true)
//	                    .filter(Holiday::isEnabled)
//	                    .collectList()
//	                    .flatMapMany(Flux::fromIterable);
//
//	            Flux<Integer> optionalGroupsFlux = allHolidaysFlux
//	                    .flatMap(holiday -> optionalHolidayRepository.findByHolidayIdAndUserId(holiday.getId(), userProfile.getId())
//	                            .switchIfEmpty(Mono.empty())
//	                            .flatMapMany(optionalHoliday -> Flux.just(holiday.getOptionalGroup())))
//	                    .distinct().sort();
//
//	            AtomicReference<Flux<Holiday>> filteredHolidaysFluxRef = new AtomicReference<>(Flux.empty());
//
//	            return optionalGroupsFlux
//	                    .defaultIfEmpty(0)
//	                    .concatMap(optionalGroup -> {
//	                        Flux<HolidayVO> resultFlux;
//	                        if (optionalGroup == 0) {
//	                            filteredHolidaysFluxRef.set(allHolidaysFlux);
//	                            resultFlux = filteredHolidaysFluxRef.get().map(commonMapper::mapFromHolidayBO)
//	                                    .concatWith(Flux.just(new HolidayVO()).hide())
//	                                    .take(1);
//	                            return resultFlux;
//	                        } else {
//	                            return filteredHolidaysFluxRef.get().collectList().flatMapMany(filteredHolidays -> {
//	                                if (filteredHolidays.isEmpty()) {
//	                                    filteredHolidaysFluxRef.set(allHolidaysFlux);
//	                                    Flux<Holiday> updatedFilteredHolidays = filteredHolidaysFluxRef.get()
//	                                            .filter(h -> !(h.getOptionalGroup().equals(optionalGroup)))
//	                                            .collectList()
//	                                            .flatMapMany(updatedHolidays -> Flux.fromIterable(updatedHolidays));
//	                                    filteredHolidaysFluxRef.set(updatedFilteredHolidays);
//	                                } else {
//	                                    Flux<Holiday> updatedFilteredHolidays = filteredHolidaysFluxRef.get()
//	                                            .filter(h -> !(h.getOptionalGroup().equals(optionalGroup)))
//	                                            .collectList()
//	                                            .flatMapMany(updatedHolidays -> Flux.fromIterable(updatedHolidays));
//	                                    updatedFilteredHolidays.subscribe();
//	                                    filteredHolidaysFluxRef.set(updatedFilteredHolidays);
//	                                }
//	                                return Flux.fromIterable(filteredHolidays);
//	                            });
//	                        }
//	                    })
//	                    .last()
//	                    .flatMapMany(last -> Flux.defer(() -> filteredHolidaysFluxRef.get().map(commonMapper::mapFromHolidayBO)));
//	        } else {
//	            HolidayVO holidayVO = new HolidayVO();
//	            holidayVO.setMessage("User doesn't exist");
//	            return Flux.just(holidayVO);
//	        }
//	    })
//	            .sort(Comparator.comparing(HolidayVO::getId).reversed())
//	            .doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Completed"));
//	}
//
//
//
//
//
//
////	@Override
////	public Flux<HolidayVO> getAllOptionalHolidayForUser(String empCode) {
////	    LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Started");
////
////	    Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
////	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode).retrieve()
////	            .bodyToMono(UserResponseDto.class);
////
////	    return userResponseMono.flatMapMany(user -> {
////	        if (user != null && user.getData() != null) {
////	            UserProfileDto userProfile = user.getData();
////	            return holidayRepository.findByIsOptional(true)
////	                    .filter(Holiday::isEnabled)
////	                    .flatMap(holiday ->
////	                            Mono.just(holiday)
////	                                    .filterWhen(h -> optionalHolidayRepository.findByHolidayIdAndUserId(h.getId(), userProfile.getId()).hasElement())
////	                                    .switchIfEmpty(
////	                                            holidayRepository.findByIsOptional(true)
////	                                                    .filter(Holiday::isEnabled)
////	                                                    .map(commonMapper::mapFromHolidayBO)
////	                                                    .doOnNext(holidayVO -> LOGGER.info("Mapped original holiday: {}", holidayVO))
////	                                    )
////	                    )
////	                    .flatMapMany(hasElements -> {
////	                        if (hasElements != null) {
////	                            LOGGER.info("Optional holiday found: {}", hasElements);
////	                            return holidayRepository.findByIsOptional(true)
////	                                    .filter(Holiday::isEnabled)
////	                                    .filter(h -> !h.getOptionalGroup().equals(hasElements.getOptionalGroup()))
////	                                    .map(commonMapper::mapFromHolidayBO)
////	                                    .doOnNext(holidayVO -> LOGGER.info("Mapped holiday: {}", holidayVO));
////	                        } else {
////	                            LOGGER.info("Optional holiday not found");
////	                            return Flux.empty();
////	                        }
////	                    });
////	        } else {
////	            HolidayVO holidayVO = new HolidayVO();
////	            holidayVO.setMessage("User doesn't exist");
////	            return Flux.just(holidayVO);
////	        }
////	    })
////	    .sort(Comparator.comparing(HolidayVO::getId))
////	    .doOnTerminate(() -> LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Completed"));
////	}
//
//
//
//
//
//	
////	@Override
////	public Flux<HolidayVO> getAllOptionalHolidayForUser() {
////		LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Started");
////
////		return holidayRepository.findByIsOptional(true).filter(Holiday::isEnabled)
////				.sort(Comparator.comparing(Holiday::getId)).flatMap(holiday -> {
////					HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
////					return Mono.just(holidayVO);
////				}).doOnTerminate(() -> {
////					LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Completed");
////				});
////	}
////	
//	@Override
//	public Flux<HolidayVO> getAllNonOptionalHolidayForUser() {
//		LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Started");
//
//		return holidayRepository.findByIsOptional(false).filter(Holiday::isEnabled)
//				.sort(Comparator.comparing(Holiday::getId).reversed()).flatMap(holiday -> {
//					HolidayVO holidayVO = commonMapper.mapFromHolidayBO(holiday);
//					return Mono.just(holidayVO);
//				}).doOnTerminate(() -> {
//					LOGGER.info("HolidayServiceImpl: getAllOptionalHolidayForUser() Completed");
//				});
//	}
//	

//	

//
//	private Mono<HolidayVO> processHolidayVO(HolidayVO holidayVO, UserResponseDto user) {
//	    if (user != null && user.getData() != null) {
//	        UserProfileDto userProfile = user.getData();
//	        OptionalHoliday optionalHoliday = new OptionalHoliday();
//	        optionalHoliday.setUserId(userProfile.getId());
//	        optionalHoliday.setHolidayId(holidayVO.getId());
//	        return optionalHolidayRepository.save(optionalHoliday)
//	                .thenReturn(holidayVO);
//	    } else {
//	        holidayVO.setMessage("User doesn't exist");
//	        return Mono.just(holidayVO);
//	    }
//	}
//
//	@Override
//	public Flux<HolidayVO> getAllSelectedOptionalHolidayForUser(String empCode) {
//	    Mono<UserResponseDto> userResponseMono = webClientBuilder.build().get()
//	            .uri(Constants.USER_SERVICE_URL + "/api/user/get-user-by-empCode/" + empCode)
//	            .retrieve().bodyToMono(UserResponseDto.class);
//
//	    return userResponseMono.flatMapMany(userResponse -> {
//	        if (userResponse != null && userResponse.getData() != null) {
//	            UserProfileDto userProfile = userResponse.getData();
//	            return optionalHolidayRepository.findByUserId(userProfile.getId())
//	                    .flatMap(optionalHoliday ->
//	                            holidayRepository.findById(optionalHoliday.getHolidayId())
//	                                    .map(holiday -> commonMapper.mapFromHolidayBO(holiday))
//	                    )
//	                    .sort(Comparator.comparing(HolidayVO::getId).reversed()); 
//
//	        } else {
//	            return Flux.empty();
//	        }
//	    });
//	}

}
