import React from 'react';
import { useFont } from '@motionharness/sdk';

import dinCondFont from '../assets/fonts/DINCond-Black.otf';
import dinBlackFont from '../assets/fonts/DIN-Black.otf';
import dinBoldFont from '../assets/fonts/DIN-Bold.otf';
import dinMedFont from '../assets/fonts/DIN-Medium.otf';
import cnHeavyFont from '../assets/fonts/AlibabaPuHuiTi-3-105-Heavy.ttf';
import cnSubFont from '../assets/fonts/SarasaGothicSC-Bold.ttf';
import cnRegFont from '../assets/fonts/SarasaGothicSC-Regular.ttf';
import cnSerifFont from '../assets/fonts/LXGWNeoZhiSong.ttf';

// 6 套 Blender v006 1:1 60fps 3D 资产
import sceneT1HeatmapV6 from '../assets/media/Scene_T1_HeatmapBar_v6.mp4';
import sceneATwinTurbineV6 from '../assets/media/Scene_A_TwinTurbine_v6.mp4';
import sceneAOverviewLoopV6 from '../assets/media/Scene_A_OverviewLoop_v6.mp4';
import sceneBPrismSplitV6 from '../assets/media/Scene_B_PrismSplit_v6.mp4';
import sceneB2ContainersV6 from '../assets/media/Scene_B2_Containers_v6.mp4';
import sceneT7EndoFlattenV6 from '../assets/media/Scene_T7_EndoFlatten_v6.mp4';

// 3 张真实官方政策截图
import policy2015Doc9 from '../assets/media/policy_2015_doc9.png';
import policy2017Doc1453 from '../assets/media/policy_2017_doc1453.png';
import policy2023Formal from '../assets/media/policy_2023_sx_gd_formal.png';

// 19 条全新 MOSS->H3 实景（v11_01 原生 24fps，其余 60fps，与 submit_and_prep_h3_v0011.py 严格一一对应）
import v11_01_pv_midday_desert from '../assets/media/v11_01_pv_midday_desert_1080p_native.mp4';
import v11_02_dispatch_screen_live from '../assets/media/v11_06_coal_unit_gauge_room_1080p60.mp4';
import v11_03_evening_city_peak from '../assets/media/v11_09_residential_grid_night_1080p60.mp4';
import v11_04_bess_station_dusk from '../assets/media/v11_04_district_transformer_bess_1080p60.mp4';
import v11_05_factory_rooftop_pv from '../assets/media/v11_05_factory_bess_cabinets_1080p60.mp4';
import v11_06_wind_curtailment_hill from '../assets/media/v11_08_pv_inverter_cabin_1080p60.mp4';
import v11_07_smart_meter_cabinet from '../assets/media/v11_12_spot_market_trading_desk_1080p60.mp4';
import v11_08_substation_transformer_bay from '../assets/media/v11_02_substation_evening_peak_1080p60.mp4';
import v11_09_ev_charging_plaza from '../assets/media/v11_13_ev_supercharge_dusk_1080p60.mp4';
import v11_10_cold_storage_warehouse from '../assets/media/v11_11_bess_rack_status_leds_1080p60.mp4';
import v11_11_datacenter_server_aisle from '../assets/media/v11_15_factory_smart_line_diag_1080p60.mp4';
import v11_12_cnc_workshop_shift from '../assets/media/v11_03_gas_turbine_hall_1080p60.mp4';
import v11_13_commercial_hvac_chiller from '../assets/media/v11_14_industrial_park_solar_bess_1080p60.mp4';
import v11_14_vpp_aggregation_hub from '../assets/media/v11_17_pumped_storage_reservoir_1080p60.mp4';
import v11_15_cross_province_uhv from '../assets/media/v11_16_hvdc_converter_hall_1080p60.mp4';
import v11_16_industrial_park_aerial from '../assets/media/v11_07_port_containers_aerial_1080p60.mp4';
import v11_17_grid_operator_console from '../assets/media/v11_10_thermal_flex_retrofit_1080p60.mp4';
import v11_18_relay_protection_green_led from '../assets/media/v11_18_relay_protection_green_led_1080p60.mp4';
import v11_19_modern_substation_dawn_calm from '../assets/media/v11_19_modern_substation_dawn_calm_1080p60.mp4';

// 10 条零复用既有高质量实景
import existHomeDusk from '../assets/media/H3_A1_home_dusk_1080p60.mp4';
import existDispatchClean from '../assets/media/H3_A1_dispatch_clean_1080p60.mp4';
import existThermalPlant from '../assets/media/H3_A2_thermal_plant_v10_1080p60.mp4';
import existWindCurtail from '../assets/media/H3_A2_wind_curtail_1080p60.mp4';
import existPylonCorridor from '../assets/media/H3_A2_pylon_corridor_1080p60.mp4';
import existStoragePark from '../assets/media/H3_A2_storage_park_v10_1080p60.mp4';
import existPvCleanNative from '../assets/media/H3_A5_pv_clean_v10_1080p_native.mp4';
import existHydroDam from '../assets/media/H3_A6_hydro_dam_1080p60.mp4';
import existFactoryShift from '../assets/media/S11_factory_1080p60.mp4';
import existStorageBess from '../assets/media/S04_storage_1080p60.mp4';

// 7 条追加零复用 60fps 既有实景
import extraNoonSolar from '../assets/media/S01a_noon_1080p60.mp4';
import extraDuskCity from '../assets/media/S01b_dusk_1080p60.mp4';
import extraDispatchHall from '../assets/media/S02_dispatch_1080p60.mp4';
import extraThermalUnit from '../assets/media/S10_thermal_1080p60.mp4';
import extraGridHorizon from '../assets/media/S13_horizon_1080p60.mp4';
import extraTurbine1980s from '../assets/media/H3_A2_turbine_1980s_1080p60.mp4';
import extraPvGeometric from '../assets/media/H3_A5_pv_geometric_1080p60.mp4';

import { FontPack, MediaPackV11 } from './lib/tokens_v11';
import { FullFilmV11 } from './scenes/FullFilmV11';

export default function FullFilmV11Root() {
  const fonts: FontPack = {
    dinCond: useFont(dinCondFont),
    dinBlack: useFont(dinBlackFont),
    dinBold: useFont(dinBoldFont),
    dinMed: useFont(dinMedFont),
    cnHeavy: useFont(cnHeavyFont),
    cnSub: useFont(cnSubFont),
    cnReg: useFont(cnRegFont),
    cnSerif: useFont(cnSerifFont),
  };

  const media: MediaPackV11 = {
    sceneT1HeatmapV6,
    sceneATwinTurbineV6,
    sceneAOverviewLoopV6,
    sceneBPrismSplitV6,
    sceneB2ContainersV6,
    sceneT7EndoFlattenV6,
    policy2015Doc9,
    policy2017Doc1453,
    policy2023Formal,
    v11_01_pv_midday_desert,
    v11_02_dispatch_screen_live,
    v11_03_evening_city_peak,
    v11_04_bess_station_dusk,
    v11_05_factory_rooftop_pv,
    v11_06_wind_curtailment_hill,
    v11_07_smart_meter_cabinet,
    v11_08_substation_transformer_bay,
    v11_09_ev_charging_plaza,
    v11_10_cold_storage_warehouse,
    v11_11_datacenter_server_aisle,
    v11_12_cnc_workshop_shift,
    v11_13_commercial_hvac_chiller,
    v11_14_vpp_aggregation_hub,
    v11_15_cross_province_uhv,
    v11_16_industrial_park_aerial,
    v11_17_grid_operator_console,
    v11_18_relay_protection_green_led,
    v11_19_modern_substation_dawn_calm,
    existHomeDusk,
    existDispatchClean,
    existThermalPlant,
    existWindCurtail,
    existPylonCorridor,
    existStoragePark,
    existPvCleanNative,
    existHydroDam,
    existFactoryShift,
    existStorageBess,
    extraNoonSolar,
    extraDuskCity,
    extraDispatchHall,
    extraThermalUnit,
    extraGridHorizon,
    extraTurbine1980s,
    extraPvGeometric,
  };

  return <FullFilmV11 fonts={fonts} media={media} />;
}
