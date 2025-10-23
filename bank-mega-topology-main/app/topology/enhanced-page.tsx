"use client"

import { useEffect, useRef, useState } from "react"
import * as go from "gojs"
import { ReactDiagram } from "gojs-react"
import { Database, Network, X, Activity, AlertCircle, CheckCircle, Info, Layers, GitBranch } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import Navbar from "@/components/navbar"

// Sample data with better organization
const sampleTopologyData = {
  topology_main_process: {
    components: [
      // Client Layer
      {
        instance_id: "OI-MOBILEAPP",
        key: "OI-MOBILEAPP",
        text: "Mobile Banking App",
        type: "Server",
        is_active: true,
        layer: "client",
        details: {
          item: "Mobile Banking Interface",
          type: "Application",
          category: "Software",
          reconciliation_identity: "RI-MOBILE",
          class_id: "BMC.CORE:BMC_APPLICATION",
          name: "Mobile Banking App",
          description: "Mobile channel for customer banking",
        },
      },
      {
        instance_id: "OI-WEBAPP",
        key: "OI-WEBAPP",
        text: "Web Banking Portal",
        type: "Server",
        is_active: true,
        layer: "client",
        details: {
          item: "Web Banking Interface",
          type: "Application",
          category: "Software",
          reconciliation_identity: "RI-WEB",
          class_id: "BMC.CORE:BMC_APPLICATION",
          name: "Web Banking App",
          description: "Web channel for customer banking",
        },
      },
      {
        instance_id: "OI-ATM",
        key: "OI-ATM",
        text: "ATM Network",
        type: "Server",
        is_active: true,
        layer: "client",
        details: {
          item: "ATM System",
          type: "Terminal",
          category: "Software",
          reconciliation_identity: "RI-ATM",
          class_id: "BMC.CORE:BMC_SYSTEM",
          name: "ATM Interface",
          description: "Physical ATM access point",
        },
      },
      // Gateway Layer
      {
        instance_id: "OI-APIGW",
        key: "OI-APIGW",
        text: "API Gateway",
        type: "Network",
        is_active: true,
        layer: "gateway",
        details: {
          item: "API Gateway and Load Balancer",
          type: "Service",
          category: "Network",
          reconciliation_identity: "RI-GATEWAY",
          class_id: "BMC.CORE:BMC_RESOURCEPOOL",
          name: "API Gateway / Load Balancer",
          description: "Routes requests from channels to services",
        },
      },
      // Service Layer
      {
        instance_id: "OI-TRANSACTION",
        key: "OI-TRANSACTION",
        text: "Transaction Service",
        type: "Server",
        is_active: true,
        layer: "service",
        details: {
          item: "Transaction Microservice",
          type: "Service",
          category: "Business Logic",
          reconciliation_identity: "RI-TRANSACTION",
          class_id: "BMC.CORE:BMC_APPLICATION",
          name: "Transaction Service",
          description: "Handles financial transactions",
        },
      },
      {
        instance_id: "OI-FRAUD",
        key: "OI-FRAUD",
        text: "Fraud Detection",
        type: "Server",
        is_active: true,
        layer: "service",
        details: {
          item: "Fraud Detection Microservice",
          type: "Service",
          category: "Security",
          reconciliation_identity: "RI-FRAUD",
          class_id: "BMC.CORE:BMC_APPLICATION",
          name: "Fraud Detection Service",
          description: "Detects and flags suspicious transactions",
        },
      },
      // Core Layer
      {
        instance_id: "OI-COREBANKING",
        key: "OI-COREBANKING",
        text: "Core Banking System",
        type: "Server",
        is_active: true,
        layer: "core",
        details: {
          item: "Core Banking System",
          type: "System",
          category: "Core",
          reconciliation_identity: "RI-COREBANKING",
          class_id: "BMC.CORE:BMC_SYSTEM",
          name: "Core Banking",
          description: "Manages accounts, ledger, customer data",
        },
      },
      // Data Layer
      {
        instance_id: "OI-CUSTDB",
        key: "OI-CUSTDB",
        text: "Customer Database",
        type: "Storage",
        is_active: true,
        layer: "data",
        details: {
          item: "On-Prem Customer DB",
          type: "Database",
          category: "Storage",
          reconciliation_identity: "RI-CUSTDB",
          class_id: "BMC.CORE:BMC_DATABASE",
          name: "Customer DB",
          description: "Stores customer and account information",
        },
      },
      {
        instance_id: "OI-CLOUDDB",
        key: "OI-CLOUDDB",
        text: "Analytics Cloud DB",
        type: "Storage",
        is_active: true,
        layer: "data",
        details: {
          item: "Cloud Analytics DB",
          type: "Database",
          category: "Storage",
          reconciliation_identity: "RI-CLOUDDB",
          class_id: "BMC.CORE:BMC_DATABASE",
          name: "Cloud Analytics DB",
          description: "Cloud-based storage for analytics and BI",
        },
      },
      // Infrastructure Layer
      {
        instance_id: "OI-HARDWARE",
        key: "OI-HARDWARE",
        text: "Server Infrastructure",
        type: "Infrastructure",
        is_active: true,
        layer: "infrastructure",
        details: {
          item: "Banking Hardware Cluster",
          type: "Infrastructure",
          category: "Hardware",
          reconciliation_identity: "RI-HARDWARE",
          class_id: "BMC.CORE:BMC_COMPUTINGSYSTEM",
          name: "Server Cluster",
          description: "Hosts core banking and services",
        },
      },
    ],
    relations: [
      // Client to Gateway
      { from: "OI-MOBILEAPP", key: "REL-MOB-API", to: "OI-APIGW", name: "API_CALLS", two_way: "false" },
      { from: "OI-WEBAPP", key: "REL-WEB-API", to: "OI-APIGW", name: "API_CALLS", two_way: "false" },
      { from: "OI-ATM", key: "REL-ATM-API", to: "OI-APIGW", name: "API_CALLS", two_way: "false" },

      // Gateway to Services
      { from: "OI-APIGW", key: "REL-API-TRANSACTION", to: "OI-TRANSACTION", name: "ROUTES_TO", two_way: "false" },
      { from: "OI-APIGW", key: "REL-API-FRAUD", to: "OI-FRAUD", name: "ROUTES_TO", two_way: "false" },

      // Services to Core
      { from: "OI-TRANSACTION", key: "REL-TRAN-CORE", to: "OI-COREBANKING", name: "USES_CORE", two_way: "false" },
      { from: "OI-FRAUD", key: "REL-FRAUD-CORE", to: "OI-COREBANKING", name: "QUERIES", two_way: "false" },

      // Core to Data
      { from: "OI-COREBANKING", key: "REL-CORE-CUSTDB", to: "OI-CUSTDB", name: "STORES_DATA", two_way: "false" },
      { from: "OI-TRANSACTION", key: "REL-TRAN-CLOUD", to: "OI-CLOUDDB", name: "LOGS_TO", two_way: "false" },
      { from: "OI-FRAUD", key: "REL-FRAUD-CLOUD", to: "OI-CLOUDDB", name: "ANALYTICS", two_way: "false" },

      // Infrastructure hosting
      { from: "OI-COREBANKING", key: "REL-CORE-HW", to: "OI-HARDWARE", name: "HOSTED_ON", two_way: "false" },
      { from: "OI-TRANSACTION", key: "REL-TRAN-HW", to: "OI-HARDWARE", name: "HOSTED_ON", two_way: "false" },
      { from: "OI-FRAUD", key: "REL-FRAUD-HW", to: "OI-HARDWARE", name: "HOSTED_ON", two_way: "false" },
      { from: "OI-APIGW", key: "REL-API-HW", to: "OI-HARDWARE", name: "HOSTED_ON", two_way: "false" },
    ],
  },
}

export default function EnhancedTopologyArchitecture() {
  const diagramRef = useRef(null)
  const [nodeData, setNodeData] = useState<any[]>([])
  const [linkData, setLinkData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [modalIsOpen, setModalIsOpen] = useState(false)
  const [modalContent, setModalContent] = useState<any>(null)

  const closeModal = () => {
    setModalIsOpen(false)
    setModalContent(null)
  }

  useEffect(() => {
    setNodeData(sampleTopologyData.topology_main_process.components)
    setLinkData(sampleTopologyData.topology_main_process.relations)
    setLoading(false)
  }, [])

  function initDiagram() {
    const $ = go.GraphObject.make

    const diagram = $(go.Diagram, {
      initialAutoScale: go.Diagram.Uniform,
      initialContentAlignment: go.Spot.Center,
      "undoManager.isEnabled": true,
      model: new go.GraphLinksModel({ linkKeyProperty: "key" }),
      padding: new go.Margin(30, 30, 30, 30),
    })

    // Bank Mega styled links
    diagram.linkTemplate = $(
      go.Link,
      {
        routing: go.Link.AvoidsNodes,
        corner: 20,
        selectionAdorned: false,
        curve: go.Link.JumpGap,
      },
      $(go.Shape, {
        stroke: "#3A3A3C",
        strokeWidth: 3,
        opacity: 0.8,
      }),
      $(go.Shape, {
        toArrow: "Standard",
        stroke: "#3A3A3C",
        fill: "#3A3A3C",
        scale: 1.4,
      }),
      $(
        go.TextBlock,
        {
          segmentIndex: 0,
          segmentFraction: 0.5,
          font: "bold 10px Inter, sans-serif",
          stroke: "#3A3A3C",
          background: "white",
          margin: 4,
          padding: new go.Margin(3, 8, 3, 8),
        },
        new go.Binding("text", "name"),
      ),
    )

    // Enhanced Bank Mega styled nodes
    diagram.nodeTemplate = $(
      go.Node,
      "Auto",
      {
        locationSpot: go.Spot.Center,
        click: (e, node) => {
          setModalContent(node.data)
          setModalIsOpen(true)
        },
        selectionAdorned: false,
        shadowOffset: new go.Point(4, 4),
        shadowBlur: 15,
        shadowColor: "rgba(58,58,60,0.2)",
      },
      $(
        go.Shape,
        "RoundedRectangle",
        {
          fill: "white",
          strokeWidth: 3,
          parameter1: 20,
        },
        new go.Binding("stroke", "is_active", (active) => (active ? "#FFC20E" : "#E25826")),
        new go.Binding("fill", "layer", (layer) => {
          switch (layer) {
            case "client":
              return "linear-gradient(135deg, #FFF9E6, #FFFFFF)"
            case "gateway":
              return "linear-gradient(135deg, #FFF2E6, #FFFFFF)"
            case "service":
              return "linear-gradient(135deg, #F5F5F5, #FFFFFF)"
            case "core":
              return "linear-gradient(135deg, #E6E6E6, #FFFFFF)"
            case "data":
              return "linear-gradient(135deg, #FFFACD, #FFFFFF)"
            case "infrastructure":
              return "linear-gradient(135deg, #F0F0F0, #FFFFFF)"
            default:
              return "white"
          }
        }),
      ),

      $(
        go.Panel,
        "Horizontal",
        {
          margin: 24,
        },
        // Enhanced icon with Bank Mega branding
        $(
          go.Panel,
          "Auto",
          {
            margin: new go.Margin(0, 20, 0, 0),
          },
          $(
            go.Shape,
            "RoundedRectangle",
            {
              width: 64,
              height: 64,
              parameter1: 16,
              strokeWidth: 3,
            },
            new go.Binding("fill", "type", (type) => {
              switch (type?.toLowerCase()) {
                case "server":
                  return "#FFC20E"
                case "storage":
                  return "#E25826"
                case "network":
                  return "#3A3A3C"
                case "infrastructure":
                  return "#939598"
                default:
                  return "#FFC20E"
              }
            }),
            new go.Binding("stroke", "is_active", (active) => (active ? "#3A3A3C" : "#939598")),
          ),
          $(
            go.TextBlock,
            {
              font: "bold 24px Arial",
              stroke: "white",
              textAlign: "center",
            },
            new go.Binding("text", "type", (type) => {
              switch (type?.toLowerCase()) {
                case "server":
                  return "🖥️"
                case "storage":
                  return "💾"
                case "network":
                  return "🌐"
                case "infrastructure":
                  return "🏗️"
                default:
                  return "⚙️"
              }
            }),
          ),
        ),

        $(
          go.Panel,
          "Vertical",
          {
            alignment: go.Spot.Left,
            width: 180,
          },
          // Enhanced title
          $(
            go.TextBlock,
            {
              font: "bold 16px Inter, sans-serif",
              stroke: "#3A3A3C",
              wrap: go.TextBlock.WrapFit,
              width: 180,
              textAlign: "left",
              margin: new go.Margin(0, 0, 8, 0),
            },
            new go.Binding("text"),
          ),

          // Layer indicator
          $(
            go.Panel,
            "Horizontal",
            {
              margin: new go.Margin(0, 0, 6, 0),
            },
            $(
              go.Shape,
              "RoundedRectangle",
              {
                width: 6,
                height: 18,
                parameter1: 3,
                strokeWidth: 0,
                margin: new go.Margin(0, 8, 0, 0),
              },
              new go.Binding("fill", "layer", (layer) => {
                switch (layer) {
                  case "client":
                    return "#FFC20E"
                  case "gateway":
                    return "#E25826"
                  case "service":
                    return "#3A3A3C"
                  case "core":
                    return "#939598"
                  case "data":
                    return "#FFC20E"
                  case "infrastructure":
                    return "#E25826"
                  default:
                    return "#939598"
                }
              }),
            ),
            $(
              go.TextBlock,
              {
                font: "11px Inter, sans-serif",
                stroke: "#939598",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              },
              new go.Binding("text", "layer", (layer) => layer || "system"),
            ),
          ),

          // Type description
          $(
            go.TextBlock,
            {
              font: "13px Inter, sans-serif",
              stroke: "#3A3A3C",
              textAlign: "left",
              width: 180,
              wrap: go.TextBlock.WrapFit,
              margin: new go.Margin(0, 0, 10, 0),
            },
            new go.Binding("text", "details", (d) => (d ? d.type : "")),
          ),

          // Status with Bank Mega styling
          $(
            go.Panel,
            "Horizontal",
            {
              alignment: go.Spot.Left,
            },
            $(
              go.Shape,
              "Circle",
              {
                width: 12,
                height: 12,
                strokeWidth: 0,
                margin: new go.Margin(0, 8, 0, 0),
              },
              new go.Binding("fill", "is_active", (active) => (active ? "#FFC20E" : "#E25826")),
            ),
            $(
              go.TextBlock,
              {
                font: "bold 12px Inter, sans-serif",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              },
              new go.Binding("text", "is_active", (active) => (active ? "ONLINE" : "OFFLINE")),
              new go.Binding("stroke", "is_active", (active) => (active ? "#3A3A3C" : "#E25826")),
            ),
          ),
        ),
      ),
    )

    // Improved hierarchical layout
    diagram.layout = $(go.LayeredDigraphLayout, {
      direction: 90,
      layerSpacing: 140,
      columnSpacing: 100,
      setsPortSpots: false,
      packOption: go.LayeredDigraphLayout.PackStraighten,
      layeringOption: go.LayeredDigraphLayout.LayerLongestPathSource,
      cycleRemoveOption: go.LayeredDigraphLayout.CycleDepthFirst,
      initializeOption: go.LayeredDigraphLayout.InitDepthFirstOut,
      aggressiveOption: go.LayeredDigraphLayout.AggressiveLess,
    })

    return diagram
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FFF9E6] to-[#FFF2E6]">
        <Navbar title="Bank Mega - IT Operations Topology" />
        <div className="flex justify-center items-center h-[80vh]">
          <div className="text-center">
            <Activity className="w-8 h-8 animate-spin mx-auto mb-4 text-[#E25826]" />
            <p className="text-[#3A3A3C]">Loading topology architecture...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9E6] to-[#FFF2E6]">
      <Navbar title="Bank Mega - IT Operations Topology" />

      <div className="pt-20 p-6">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          {/* Enhanced header with Bank Mega branding */}
          <div className="mb-6">
            <Card className="bg-gradient-to-r from-[#E25826] to-[#FFC20E] text-white border-0 shadow-xl">
              <CardContent className="p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold mb-3 flex items-center space-x-3">
                      <GitBranch className="w-8 h-8" />
                      <span>Banking System Architecture</span>
                    </h1>
                    <p className="text-orange-100 text-lg">
                      Comprehensive topology visualization with layered architecture
                    </p>
                  </div>
                  <div className="flex items-center space-x-6">
                    <div className="text-center bg-white/10 rounded-lg p-4">
                      <div className="text-3xl font-bold">{nodeData.length}</div>
                      <div className="text-sm text-orange-100">Components</div>
                    </div>
                    <div className="text-center bg-white/10 rounded-lg p-4">
                      <div className="text-3xl font-bold">{linkData.length}</div>
                      <div className="text-sm text-orange-100">Relations</div>
                    </div>
                    <div className="text-center bg-white/10 rounded-lg p-4">
                      <div className="text-3xl font-bold">6</div>
                      <div className="text-sm text-orange-100">Layers</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Architecture layers legend */}
          <div className="mb-6">
            <Card className="border-[#939598]/20">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2 text-[#3A3A3C]">
                  <Layers className="w-5 h-5" />
                  <span>Architecture Layers</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {[
                    { name: "Client", color: "#FFC20E", desc: "User interfaces" },
                    { name: "Gateway", color: "#E25826", desc: "API routing" },
                    { name: "Service", color: "#3A3A3C", desc: "Business logic" },
                    { name: "Core", color: "#939598", desc: "Banking core" },
                    { name: "Data", color: "#FFC20E", desc: "Databases" },
                    { name: "Infrastructure", color: "#E25826", desc: "Hardware" },
                  ].map((layer) => (
                    <div key={layer.name} className="flex items-center space-x-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: layer.color }} />
                      <div>
                        <div className="font-semibold text-sm text-[#3A3A3C]">{layer.name}</div>
                        <div className="text-xs text-[#939598]">{layer.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className={`${modalIsOpen ? "lg:col-span-3" : "lg:col-span-4"} transition-all duration-300`}>
              <Card className="h-[800px] border-[#939598]/20">
                <CardHeader className="border-b border-[#939598]/10">
                  <CardTitle className="flex items-center space-x-2 text-[#3A3A3C]">
                    <Network className="w-5 h-5" />
                    <span>System Topology</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="h-[720px] overflow-hidden">
                    <ReactDiagram
                      ref={diagramRef}
                      initDiagram={initDiagram}
                      divClassName="w-full h-full"
                      nodeDataArray={nodeData}
                      linkDataArray={linkData}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {modalIsOpen && modalContent && (
              <div className="lg:col-span-1">
                <Card className="h-[800px] sticky top-6 border-[#939598]/20">
                  <CardHeader className="pb-3 border-b border-[#939598]/10">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center space-x-2 text-[#3A3A3C]">
                        <Info className="w-5 h-5" />
                        <span className="truncate">{modalContent.text}</span>
                      </CardTitle>
                      <Button variant="ghost" size="sm" onClick={closeModal} className="h-8 w-8 p-0">
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>

                  <CardContent className="p-0">
                    <ScrollArea className="h-[700px] px-6">
                      <div className="space-y-6 py-4">
                        {/* Status Badge */}
                        <div className="flex items-center space-x-2">
                          <Badge
                            className={`flex items-center space-x-1 ${
                              modalContent.is_active
                                ? "bg-[#FFC20E] text-[#3A3A3C] hover:bg-[#FFC20E]/80"
                                : "bg-[#E25826] text-white hover:bg-[#E25826]/80"
                            }`}
                          >
                            {modalContent.is_active ? (
                              <CheckCircle className="w-3 h-3" />
                            ) : (
                              <AlertCircle className="w-3 h-3" />
                            )}
                            <span>{modalContent.is_active ? "ONLINE" : "OFFLINE"}</span>
                          </Badge>
                        </div>

                        {/* Layer Info */}
                        <div className="bg-gradient-to-r from-[#FFF9E6] to-[#FFF2E6] p-4 rounded-lg">
                          <label className="text-sm font-semibold text-[#3A3A3C] uppercase tracking-wide">
                            Architecture Layer
                          </label>
                          <p className="text-lg font-bold text-[#E25826] capitalize">
                            {modalContent.layer || "System"}
                          </p>
                        </div>

                        {/* Basic Info */}
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-semibold text-[#3A3A3C]">Instance ID</label>
                            <p className="text-sm text-[#3A3A3C] font-mono bg-[#F5F5F5] p-3 rounded-lg border border-[#939598]/20">
                              {modalContent.instance_id || "N/A"}
                            </p>
                          </div>

                          <div>
                            <label className="text-sm font-semibold text-[#3A3A3C]">Component Type</label>
                            <p className="text-sm text-[#3A3A3C] bg-[#F5F5F5] p-3 rounded-lg border border-[#939598]/20">
                              {modalContent.type || "N/A"}
                            </p>
                          </div>
                        </div>

                        <Separator className="bg-[#939598]/20" />

                        {/* Enhanced Details Section */}
                        {modalContent.details && Object.keys(modalContent.details).length > 0 && (
                          <div className="space-y-4">
                            <h4 className="font-bold text-[#3A3A3C] flex items-center space-x-2">
                              <Database className="w-4 h-4" />
                              <span>Component Details</span>
                            </h4>

                            <div className="space-y-3">
                              {Object.entries(modalContent.details).map(([key, value]) => (
                                <div key={key} className="space-y-1">
                                  <label className="text-sm font-semibold text-[#3A3A3C] capitalize">
                                    {key.replace(/_/g, " ")}
                                  </label>
                                  <p className="text-sm text-[#3A3A3C] bg-gradient-to-r from-[#FFF9E6] to-[#FFF2E6] p-3 rounded-lg border border-[#FFC20E]/30">
                                    {String(value) || "N/A"}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
