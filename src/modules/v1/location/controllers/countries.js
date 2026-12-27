const {
    getCountries,
    getCountryByCode,
    getStatesOfCountry,
    getStateByCode,
    getCitiesOfState,
    getAllCitiesOfCountry
} = require("@countrystatecity/countries");

const asyncErrorHandler = require("../../../../shared/errors/asyncErrorHandler");
const s = require("../services");

exports.getCountries = asyncErrorHandler(async (req, res, next) => {
    const countries = await getCountries();
    const result = countries.map(({ name, iso2, emoji }) => ({
        name,
        code: iso2,
        emoji
    }));
    res.status(200).json({
        status: "success",
        result
    })
})
exports.getStatesByCountryCode = asyncErrorHandler(async (req, res, next) => {
    const states = await getStatesOfCountry(req.params.country);
    const result = states.map(({ name, iso2, country_code }) => ({
        name,
        code: iso2,
        countryCode: country_code
    }));
    res.status(200).json({
        status: "success",
        result
    })
})
exports.getCitiesByStateCode = asyncErrorHandler(async (req, res, next) => {
    const cities = await getCitiesOfState(req.params.country, req.params.state);
    const result = cities.map(({ name, state_code, country_code }) => ({
        name,
        stateCode: state_code,
        countryCode: country_code
    }));
    res.status(200).json({
        status: "success",
        result
    })
})