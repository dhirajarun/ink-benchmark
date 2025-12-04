const A = require('async');
const debug = require('debug')('engine:example');
const Y = require("yjs")
const { HocuspocusProvider } = require("@hocuspocus/provider")


class HocuspocusEngine {
  // Artillery initializes each engine with the following arguments:
  //
  // - script is the entire script object, with .config and .scenarios properties
  // - events is an EventEmitter we can use to subscribe to events from Artillery, and
  //   to report custom metrics
  // - helpers is a collection of utility functions
  constructor(script, ee, helpers) {
    this.script = script;
    this.ee = ee;
    this.helpers = helpers;

    // This would typically be the endpoint we're testing
    this.target = script.config.target;

    this.config = script.config?.engines?.hocuspocus || {};

    this.token = config?.token;

    if(!token) {
      throw new Error('no token provide')
    }

    return this
  }

  // For each scenario in the script using this engine, Artillery calls this function
  // to create a VU function
  createScenario(scenarioSpec, ee) {
  }

}

module.exports = ExampleEngine;
